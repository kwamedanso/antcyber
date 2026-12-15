// task.service.js
const { query, startTransaction } = require('../../utils/database/connection');
const { createNotification } = require('../notification/notification.service');
const {
    sendMail,
    sendBulkMail,
    renderEmailTemplate,
    getFrontendUrl,
    escapeHtml,
} = require('../email/email.service');

const getUserContactMap = async (userIds = []) => {
    const cleanIds = [...new Set((userIds || []).filter(Boolean))];
    if (!cleanIds.length) return new Map();

    const res = await query(
        `SELECT u.id, u.email, COALESCE(s.full_name, u.email) AS display_name
         FROM users u
         LEFT JOIN staffs s ON s.user_id = u.id
         WHERE u.id = ANY($1::uuid[]) AND u.is_active = TRUE`,
        [cleanIds]
    );
    return new Map(res.rows.map((r) => [r.id, r]));
};


// ============================================================================
// CONSTANTS
// ============================================================================

const VALID_PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const VALID_STATUSES = ['todo', 'in_progress', 'blocked', 'done', 'cancelled'];

// ============================================================================
// HELPERS (mirrors auth/staff service conventions)
// ============================================================================

const withTransaction = async (callback) => {
    const tx = await startTransaction();
    try {
        const result = await callback(tx.client);
        await tx.commit();
        return result;
    } catch (error) {
        try {
            await tx.rollback();
        } catch (rollbackError) {
            console.error('[Task Service] Rollback failed:', rollbackError);
        }
        throw error;
    }
};

const isEmpty = (v) => v === undefined || v === null || v === '';

const requireValue = (value, fieldName) => {
    if (isEmpty(value) || (typeof value === 'string' && !value.trim())) {
        const error = new Error(`${fieldName} is required.`);
        error.statusCode = 400;
        throw error;
    }
    return value;
};

const requireUUID = (value, fieldName) => {
    requireValue(value, fieldName);
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (typeof value !== 'string' || !uuidRegex.test(value)) {
        const error = new Error(`${fieldName} must be a valid UUID.`);
        error.statusCode = 400;
        throw error;
    }
    return value;
};

const normalizeUUIDArray = (ids, fieldName) => {
    if (!Array.isArray(ids)) {
        const error = new Error(`${fieldName} must be an array.`);
        error.statusCode = 400;
        throw error;
    }
    const normalized = ids.map((id) => requireUUID(id, `${fieldName} item`));
    const unique = [...new Set(normalized)];
    if (unique.length !== normalized.length) {
        const error = new Error(`${fieldName} contains duplicates.`);
        error.statusCode = 400;
        throw error;
    }
    return unique;
};

const normalizeDateOnly = (value, fieldName) => {
    requireValue(value, fieldName);
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value.trim())) {
        return value.trim().slice(0, 10);
    }
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) {
        const error = new Error(`${fieldName} is not a valid date.`);
        error.statusCode = 400;
        throw error;
    }
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

const toDateOnlyString = (value) => {
    if (!value) return null;
    if (typeof value === 'string') return value.split('T')[0];
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

// ============================================================================
// SEARCH INDEX
// ============================================================================

const upsertTaskSearchIndex = async (client, task) => {
    const searchText = [
        task.title,
        task.description,
        task.priority,
        task.status
    ]
        .filter((p) => p !== undefined && p !== null && p !== '')
        .join(' ')
        .toLowerCase();

    await client.query(
        `INSERT INTO task_search_index
            (entity_id, search_text, search_vector, is_active, updated_at)
         VALUES ($1, $2, to_tsvector('simple', $2), TRUE, NOW())
         ON CONFLICT (entity_id) DO UPDATE
            SET search_text   = EXCLUDED.search_text,
                search_vector = EXCLUDED.search_vector,
                is_active     = TRUE,
                updated_at    = NOW()`,
        [task.id, searchText]
    );
};

// ============================================================================
// HYDRATION — attach assignees, project, creator to a task row
// ============================================================================

const hydrateTasks = async (rows, client = null) => {
    if (!rows.length) return [];

    const q = client ? (sql, params) => client.query(sql, params) : query;
    const taskIds = rows.map((r) => r.id);

    const [assigneesResult, extensionsResult] = await Promise.all([
        q(
            `SELECT ta.task_id, u.id AS user_id, u.email,
                    s.full_name, s.first_name, s.last_name
             FROM task_assignees ta
             JOIN users u ON u.id = ta.user_id
             LEFT JOIN staffs s ON s.user_id = u.id
             WHERE ta.task_id = ANY($1::uuid[])`,
            [taskIds]
        ),
        q(
            `SELECT ter.*,
                    COALESCE(req_s.full_name, req_u.email) AS requested_by_name,
                    req_u.email AS requested_by_email,
                    COALESCE(rev_s.full_name, rev_u.email) AS reviewed_by_name
             FROM task_extension_requests ter
             JOIN users req_u ON req_u.id = ter.requested_by
             LEFT JOIN staffs req_s ON req_s.user_id = req_u.id
             LEFT JOIN users rev_u ON rev_u.id = ter.reviewed_by
             LEFT JOIN staffs rev_s ON rev_s.user_id = rev_u.id
             WHERE ter.task_id = ANY($1::uuid[])
             ORDER BY ter.created_at DESC`,
            [taskIds]
        )
    ]);

    const byTask = new Map();

    for (const a of assigneesResult.rows) {
        if (!byTask.has(a.task_id)) byTask.set(a.task_id, []);
        byTask.get(a.task_id).push({
            user_id: a.user_id,
            email: a.email,
            full_name:
                a.full_name ||
                [a.first_name, a.last_name].filter(Boolean).join(' ') ||
                a.email
        });
    }

    const extensionsByTask = new Map();
    for (const ext of extensionsResult.rows) {
        if (!extensionsByTask.has(ext.task_id)) extensionsByTask.set(ext.task_id, []);
        extensionsByTask.get(ext.task_id).push(ext);
    }

    return rows.map((r) => {
        const extensionRequests = extensionsByTask.get(r.id) || [];
        return {
            ...r,
            assignees: byTask.get(r.id) || [],
            extension_requests: extensionRequests,
            pending_extension: extensionRequests.find((e) => e.status === 'pending') || null
        };
    });
};

// ============================================================================
// CREATE
// ============================================================================

const createTask = async (payload, actorUserId) => {
    const {
        project_id,
        assignee_ids,
        due_date,
        priority = 'medium',
        title,
        description
    } = payload;

    requireUUID(project_id, 'Project ID');
    requireUUID(actorUserId, 'Actor user ID');
    requireValue(title, 'Title');
    requireValue(description, 'Description');
    requireValue(due_date, 'Due date');

    if (!VALID_PRIORITIES.includes(priority)) {
        const error = new Error('Invalid priority.');
        error.statusCode = 400;
        throw error;
    }

    const normalizedDueDate = normalizeDateOnly(due_date, 'Due date');
    const assigneeIds = normalizeUUIDArray(assignee_ids || [], 'Assignee IDs');

    if (!assigneeIds.length) {
        const error = new Error('At least one assignee is required.');
        error.statusCode = 400;
        throw error;
    }

    const hydrated = await withTransaction(async (client) => {
        // Project must exist
        const project = await client.query(
            `SELECT id FROM projects WHERE id = $1 LIMIT 1`,
            [project_id]
        );
        if (!project.rows.length) {
            const error = new Error('Project not found.');
            error.statusCode = 404;
            throw error;
        }

        // Every assignee must be a real, active user
        const users = await client.query(
            `SELECT id FROM users WHERE id = ANY($1::uuid[]) AND is_active = TRUE`,
            [assigneeIds]
        );
        if (users.rows.length !== assigneeIds.length) {
            const error = new Error('One or more assignees were not found or are inactive.');
            error.statusCode = 404;
            throw error;
        }

        // Insert the task
        const taskInsert = await client.query(
            `INSERT INTO tasks
                (project_id, title, description, due_date, priority,
                 status, created_by, updated_by)
             VALUES ($1, $2, $3, $4, $5, 'todo', $6, $6)
             RETURNING id, project_id, title, description, due_date, original_due_date, priority,
                       status, created_by, completed_at, created_at, updated_at`,
            [
                project_id,
                String(title).trim(),
                String(description).trim(),
                normalizedDueDate,
                priority,
                actorUserId
            ]
        );

        const task = taskInsert.rows[0];

        // Insert assignees
        await client.query(
            `INSERT INTO task_assignees (task_id, user_id)
             SELECT $1, UNNEST($2::uuid[])`,
            [task.id, assigneeIds]
        );

        for (const assigneeId of assigneeIds) {
            if (assigneeId !== actorUserId) {
                await createNotification({
                    userId: assigneeId,
                    actorId: actorUserId,
                    type: 'task_assigned',
                    title: 'New Task Assigned',
                    message: `You have been assigned a new task: "${title}".`,
                    link: `/admin/tasks/${task.id}`,
                    entityType: 'task',
                    entityId: task.id
                });
            }
        }

        // Search index
        await upsertTaskSearchIndex(client, task);

        // Hydrate for the response
        const [hydratedTask] = await hydrateTasks([task], client);
        return hydratedTask;
    });

    // Notify assignees by email after transaction commit
    void (async () => {
        try {
            const userMap = await getUserContactMap([actorUserId]);
            const actorName = userMap.get(actorUserId)?.display_name || 'A team member';
            const taskUrl = `${getFrontendUrl()}/admin/tasks/${hydrated.id}`;
            const dueStr = toDateOnlyString(hydrated.due_date) || 'Not set';

            const emails = (hydrated.assignees || [])
                .filter((a) => a.email && a.user_id !== actorUserId)
                .map((a) => ({
                    to: a.email,
                    subject: `New Task Assigned: ${hydrated.title}`,
                    html: renderEmailTemplate({
                        title: 'New Task Assigned',
                        subtitle: hydrated.title,
                        greeting: `Hello ${a.full_name || 'Team Member'},`,
                        bodyHtml: `<p style="margin:0 0 12px;">${escapeHtml(actorName)} assigned a new task to you.</p>`,
                        details: [
                            { label: 'Task', value: hydrated.title },
                            { label: 'Priority', value: String(hydrated.priority || '').toUpperCase() },
                            { label: 'Due Date', value: dueStr },
                            { label: 'Status', value: hydrated.status },
                        ],
                        ctaLabel: 'View Task',
                        ctaUrl: taskUrl,
                    }),
                }));

            await sendBulkMail(emails);
        } catch (err) {
            console.error('[Task Service] Failed to send task creation emails:', err.message);
        }
    })();

    return hydrated;
};

// ============================================================================
// LIST
// ============================================================================

const listTasks = async (filters = {}, pagination = {}) => {
    const {
        project_id = null,
        assignee_id = null,
        status = null,
        priority = null,
        search = null,
        created_by = null
    } = filters;

    const limit = Math.min(Math.max(Number(pagination.limit) || 20, 1), 100);
    const page = Math.max(Number(pagination.page) || 1, 1);
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (project_id) {
        requireUUID(project_id, 'Project ID');
        params.push(project_id);
        conditions.push(`t.project_id = $${params.length}`);
    }

    if (assignee_id) {
        requireUUID(assignee_id, 'Assignee ID');
        params.push(assignee_id);
        conditions.push(
            `EXISTS (SELECT 1 FROM task_assignees ta
                     WHERE ta.task_id = t.id AND ta.user_id = $${params.length})`
        );
    }

    if (created_by) {                          
        requireUUID(created_by, 'Creator ID');
        params.push(created_by);
        conditions.push(`t.created_by = $${params.length}`);
    }

    if (status) {
        if (!VALID_STATUSES.includes(status)) {
            const error = new Error('Invalid status filter.');
            error.statusCode = 400;
            throw error;
        }
        params.push(status);
        conditions.push(`t.status = $${params.length}`);
    }

    if (priority) {
        if (!VALID_PRIORITIES.includes(priority)) {
            const error = new Error('Invalid priority filter.');
            error.statusCode = 400;
            throw error;
        }
        params.push(priority);
        conditions.push(`t.priority = $${params.length}`);
    }

    if (search) {
        params.push(`%${String(search).trim().toLowerCase()}%`);
        conditions.push(
            `(LOWER(t.title) LIKE $${params.length} OR LOWER(t.description) LIKE $${params.length})`
        );
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

    // Count (same WHERE + params, no LIMIT/OFFSET)
    const countResult = await query(
        `SELECT COUNT(*)::int AS total FROM tasks t ${whereClause}`,
        params
    );
    const total = countResult.rows[0]?.total || 0;

    // Page of rows
    const listParams = [...params, limit, offset];
    const listResult = await query(
        `SELECT t.id, t.project_id, p.name AS project_name,
                t.title, t.description, t.due_date, t.original_due_date, t.priority, t.status,
                t.created_by, t.completed_at, t.created_at, t.updated_at, t.updated_by
         FROM tasks t
         JOIN projects p ON p.id = t.project_id
         ${whereClause}
         ORDER BY
            CASE t.priority
                WHEN 'urgent' THEN 1
                WHEN 'high'   THEN 2
                WHEN 'medium' THEN 3
                WHEN 'low'    THEN 4
                ELSE 5
            END,
            t.due_date ASC,
            t.created_at DESC
         LIMIT $${listParams.length - 1}
         OFFSET $${listParams.length}`,
        listParams
    );

    const hydrated = await hydrateTasks(listResult.rows);

    return {
        results: hydrated,
        pagination: {
            total,
            page,
            limit,
            total_pages: Math.ceil(total / limit) || 1
        }
    };
};

// ============================================================================
// GET ONE
// ============================================================================

const getTaskById = async (taskId) => {
    requireUUID(taskId, 'Task ID');

    const result = await query(
        `SELECT t.id, t.project_id, p.name AS project_name,
                t.title, t.description, t.due_date, t.original_due_date, t.priority, t.status,
                t.created_by, t.completed_at, t.created_at, t.updated_at, t.updated_by
         FROM tasks t
         JOIN projects p ON p.id = t.project_id
         WHERE t.id = $1
         LIMIT 1`,
        [taskId]
    );

    if (!result.rows.length) return null;
    const [task] = await hydrateTasks(result.rows);
    return task;
};

// ============================================================================
// UPDATE
// ============================================================================

const updateTask = async (taskId, payload, actorUserId) => {
    requireUUID(taskId, 'Task ID');
    requireUUID(actorUserId, 'Actor user ID');

    const {
        project_id,
        assignee_ids,
        due_date,
        priority,
        title,
        description,
        status
    } = payload;

    // Validate whatever fields were supplied (PATCH semantics)
    if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
        const error = new Error('Invalid priority.');
        error.statusCode = 400;
        throw error;
    }
    if (status !== undefined && !VALID_STATUSES.includes(status)) {
        const error = new Error('Invalid status.');
        error.statusCode = 400;
        throw error;
    }
    if (project_id !== undefined) requireUUID(project_id, 'Project ID');
    if (title !== undefined) requireValue(title, 'Title');
    if (description !== undefined) requireValue(description, 'Description');

    const normalizedDueDate =
        due_date !== undefined ? normalizeDateOnly(due_date, 'Due date') : null;

    const normalizedAssignees =
        assignee_ids !== undefined
            ? normalizeUUIDArray(assignee_ids, 'Assignee IDs')
            : null;

    if (normalizedAssignees !== null && normalizedAssignees.length === 0) {
        const error = new Error('At least one assignee is required.');
        error.statusCode = 400;
        throw error;
    }

    const { hydrated, prevStatus, newlyAddedAssigneeIds } = await withTransaction(async (client) => {
        const existing = await client.query(
            `SELECT id, status, completed_at
             FROM tasks
             WHERE id = $1
             FOR UPDATE`,
            [taskId]
        );

        if (!existing.rows.length) {
            const error = new Error('Task not found.');
            error.statusCode = 404;
            throw error;
        }

        const existingTask = existing.rows[0];
        let addedAssigneeIds = [];

        if (normalizedAssignees !== null) {
            const prevAssigneesRes = await client.query(
                `SELECT user_id FROM task_assignees WHERE task_id = $1`,
                [taskId]
            );
            const prevSet = new Set(prevAssigneesRes.rows.map((r) => r.user_id));
            addedAssigneeIds = normalizedAssignees.filter((id) => !prevSet.has(id));
        }

        // Build the dynamic UPDATE
        const sets = [];
        const params = [];

        const push = (column, value) => {
            params.push(value);
            sets.push(`${column} = $${params.length}`);
        };

        if (project_id !== undefined) push('project_id', project_id);
        if (title !== undefined) push('title', String(title).trim());
        if (description !== undefined) push('description', String(description).trim());
        if (normalizedDueDate !== null) push('due_date', normalizedDueDate);
        if (priority !== undefined) push('priority', priority);

        if (status !== undefined) {
            push('status', status);
            // Stamp completed_at when transitioning to 'done', clear it otherwise.
            if (status === 'done') {
                params.push(new Date().toISOString());
                sets.push(`completed_at = $${params.length}`);
            } else {
                sets.push('completed_at = NULL');
            }
        }

        // Always stamp updated_at / updated_by
        params.push(actorUserId);
        sets.push(`updated_by = $${params.length}`);
        sets.push('updated_at = NOW()');

        // Validate new project / assignees exist if they're being changed
        if (project_id !== undefined) {
            const p = await client.query(
                `SELECT id FROM projects WHERE id = $1 LIMIT 1`,
                [project_id]
            );
            if (!p.rows.length) {
                const error = new Error('Project not found.');
                error.statusCode = 404;
                throw error;
            }
        }

        if (normalizedAssignees !== null && normalizedAssignees.length) {
            const u = await client.query(
                `SELECT id FROM users
                 WHERE id = ANY($1::uuid[]) AND is_active = TRUE`,
                [normalizedAssignees]
            );
            if (u.rows.length !== normalizedAssignees.length) {
                const error = new Error('One or more assignees were not found or are inactive.');
                error.statusCode = 404;
                throw error;
            }
        }

        params.push(taskId);
        const updateResult = await client.query(
            `UPDATE tasks
             SET ${sets.join(', ')}
             WHERE id = $${params.length}
             RETURNING id, project_id, title, description, due_date, original_due_date, priority,
                       status, created_by, completed_at, created_at, updated_at`,
            params
        );

        const task = updateResult.rows[0];

        // Replace assignees if supplied
        if (normalizedAssignees !== null) {
            await client.query(
                `DELETE FROM task_assignees WHERE task_id = $1`,
                [taskId]
            );
            if (normalizedAssignees.length) {
                await client.query(
                    `INSERT INTO task_assignees (task_id, user_id)
                     SELECT $1, UNNEST($2::uuid[])`,
                    [taskId, normalizedAssignees]
                );
            }
        }

        await upsertTaskSearchIndex(client, task);

        const [hydratedTask] = await hydrateTasks([task], client);
        return {
            hydrated: hydratedTask,
            prevStatus: existingTask.status,
            newlyAddedAssigneeIds: addedAssigneeIds,
        };
    });

    // Notify newly added assignees and status-change stakeholders after commit
    void (async () => {
        try {
            const taskUrl = `${getFrontendUrl()}/admin/tasks/${hydrated.id}`;
            const statusChanged = status !== undefined && status !== prevStatus;
            const lookupIds = [
                actorUserId,
                hydrated.created_by,
                ...newlyAddedAssigneeIds,
                ...(hydrated.assignees || []).map((a) => a.user_id),
            ];
            const userMap = await getUserContactMap(lookupIds);
            const actorName = userMap.get(actorUserId)?.display_name || 'A team member';
            const emails = [];

            // 1. Newly assigned members
            for (const uid of newlyAddedAssigneeIds) {
                if (uid === actorUserId) continue;
                const recipient = userMap.get(uid);
                await createNotification({
                    userId: uid,
                    actorId: actorUserId,
                    type: 'task_assigned',
                    title: 'New Task Assigned',
                    message: `You have been assigned to task "${hydrated.title}".`,
                    link: `/admin/tasks/${hydrated.id}`,
                    entityType: 'task',
                    entityId: hydrated.id,
                });
                if (recipient?.email) {
                    emails.push({
                        to: recipient.email,
                        subject: `Task Assigned: ${hydrated.title}`,
                        html: renderEmailTemplate({
                            title: 'Task Assigned to You',
                            subtitle: hydrated.title,
                            greeting: `Hello ${recipient.display_name},`,
                            bodyHtml: `<p style="margin:0 0 12px;">${escapeHtml(actorName)} assigned you to a task.</p>`,
                            details: [
                                { label: 'Task', value: hydrated.title },
                                { label: 'Priority', value: String(hydrated.priority || '').toUpperCase() },
                                { label: 'Due Date', value: toDateOnlyString(hydrated.due_date) || 'Not set' },
                                { label: 'Status', value: hydrated.status },
                            ],
                            ctaLabel: 'View Task',
                            ctaUrl: taskUrl,
                        }),
                    });
                }
            }

            // 2. Status updates (e.g., completed/submitted 'done', 'blocked', 'in_progress', 'cancelled')
            if (statusChanged) {
                const notifiedStatusRecipients = new Set([actorUserId, ...newlyAddedAssigneeIds]);
                const candidateIds = [
                    hydrated.created_by,
                    ...(hydrated.assignees || []).map((a) => a.user_id),
                ].filter((uid) => uid && !notifiedStatusRecipients.has(uid));

                const statusLabel = hydrated.status === 'done'
                    ? 'Completed / Done'
                    : String(hydrated.status).replace('_', ' ');

                for (const uid of new Set(candidateIds)) {
                    const recipient = userMap.get(uid);
                    await createNotification({
                        userId: uid,
                        actorId: actorUserId,
                        type: 'task_status_updated',
                        title: `Task ${hydrated.status === 'done' ? 'Completed' : 'Status Updated'}`,
                        message: `${actorName} marked "${hydrated.title}" as ${statusLabel}.`,
                        link: `/admin/tasks/${hydrated.id}`,
                        entityType: 'task',
                        entityId: hydrated.id,
                    });
                    if (recipient?.email) {
                        emails.push({
                            to: recipient.email,
                            subject: `Task Update (${statusLabel}): ${hydrated.title}`,
                            html: renderEmailTemplate({
                                title: `Task ${hydrated.status === 'done' ? 'Completed' : 'Status Updated'}`,
                                subtitle: hydrated.title,
                                greeting: `Hello ${recipient.display_name},`,
                                bodyHtml: `<p style="margin:0 0 12px;">${escapeHtml(actorName)} updated the status of <strong>${escapeHtml(hydrated.title)}</strong> from <em>${escapeHtml(prevStatus)}</em> to <strong>${escapeHtml(statusLabel)}</strong>.</p>`,
                                details: [
                                    { label: 'Task', value: hydrated.title },
                                    { label: 'Previous Status', value: prevStatus },
                                    { label: 'New Status', value: statusLabel },
                                    { label: 'Due Date', value: toDateOnlyString(hydrated.due_date) || 'Not set' },
                                ],
                                ctaLabel: 'View Task',
                                ctaUrl: taskUrl,
                            }),
                        });
                    }
                }
            }

            if (emails.length > 0) {
                await sendBulkMail(emails);
            }
        } catch (err) {
            console.error('[Task Service] Failed to send task update emails:', err.message);
        }
    })();

    return hydrated;
};

// ============================================================================
// EXTENSION REQUESTS (Assignees request, Task creator reviews)
// ============================================================================

const fetchTaskWithProject = async (client, taskId) => {
    const result = await client.query(
        `SELECT t.id, t.project_id, p.name AS project_name,
                t.title, t.description, t.due_date, t.original_due_date, t.priority, t.status,
                t.created_by, t.completed_at, t.created_at, t.updated_at, t.updated_by
         FROM tasks t
         JOIN projects p ON p.id = t.project_id
         WHERE t.id = $1
         LIMIT 1`,
        [taskId]
    );
    return result.rows[0] || null;
};

const requestTaskExtension = async (taskId, payload, actorUserId) => {
    requireUUID(taskId, 'Task ID');
    requireUUID(actorUserId, 'Actor user ID');

    const { requested_due_date, reason } = payload || {};
    const normalizedRequestedDate = normalizeDateOnly(requested_due_date, 'Requested due date');
    requireValue(reason, 'Reason');

    const { hydrated, creatorId, prevDueDate } = await withTransaction(async (client) => {
        const taskRes = await client.query(
            `SELECT id, title, due_date, status, created_by
             FROM tasks
             WHERE id = $1
             FOR UPDATE`,
            [taskId]
        );
        const task = taskRes.rows[0];
        if (!task) {
            const error = new Error('Task not found.');
            error.statusCode = 404;
            throw error;
        }

        if (task.status === 'done' || task.status === 'cancelled') {
            const error = new Error(`Cannot request an extension for a ${task.status} task.`);
            error.statusCode = 400;
            throw error;
        }

        const assigneeCheck = await client.query(
            `SELECT 1 FROM task_assignees WHERE task_id = $1 AND user_id = $2 LIMIT 1`,
            [taskId, actorUserId]
        );
        if (!assigneeCheck.rows.length) {
            const error = new Error('Only assigned members can request a deadline extension for this task.');
            error.statusCode = 403;
            throw error;
        }

        const pendingCheck = await client.query(
            `SELECT id FROM task_extension_requests WHERE task_id = $1 AND status = 'pending' LIMIT 1`,
            [taskId]
        );
        if (pendingCheck.rows.length) {
            const error = new Error('There is already a pending extension request for this task.');
            error.statusCode = 409;
            throw error;
        }

        const currentDueDate = toDateOnlyString(task.due_date);
        if (normalizedRequestedDate <= currentDueDate) {
            const error = new Error('Requested due date must be after the current due date.');
            error.statusCode = 400;
            throw error;
        }

        await client.query(
            `INSERT INTO task_extension_requests
                (task_id, requested_by, current_due_date, requested_due_date, reason)
             VALUES ($1, $2, $3, $4, $5)`,
            [taskId, actorUserId, currentDueDate, normalizedRequestedDate, String(reason).trim()]
        );

        if (task.created_by && task.created_by !== actorUserId) {
            await createNotification({
                userId: task.created_by,
                actorId: actorUserId,
                type: 'task_extension_requested',
                title: 'Task Extension Requested',
                message: `An extension to ${normalizedRequestedDate} was requested for "${task.title}".`,
                link: `/admin/tasks/${task.id}`,
                entityType: 'task',
                entityId: task.id
            });
        }

        const fullTask = await fetchTaskWithProject(client, taskId);
        const [hydratedTask] = await hydrateTasks([fullTask], client);
        return {
            hydrated: hydratedTask,
            creatorId: task.created_by,
            prevDueDate: currentDueDate,
        };
    });

    void (async () => {
        try {
            if (!creatorId || creatorId === actorUserId) return;
            const userMap = await getUserContactMap([creatorId, actorUserId]);
            const creator = userMap.get(creatorId);
            const requesterName = userMap.get(actorUserId)?.display_name || 'An assignee';
            if (!creator?.email) return;

            await sendMail({
                to: creator.email,
                subject: `Deadline Extension Requested: ${hydrated.title}`,
                html: renderEmailTemplate({
                    title: 'Task Deadline Extension Requested',
                    subtitle: hydrated.title,
                    greeting: `Hello ${creator.display_name},`,
                    bodyHtml: `<p style="margin:0 0 12px;">${escapeHtml(requesterName)} has requested a deadline extension for <strong>${escapeHtml(hydrated.title)}</strong>.</p>`,
                    details: [
                        { label: 'Task', value: hydrated.title },
                        { label: 'Current Due Date', value: prevDueDate },
                        { label: 'Requested Due Date', value: normalizedRequestedDate },
                        { label: 'Reason', value: String(reason).trim() },
                    ],
                    ctaLabel: 'Review Request',
                    ctaUrl: `${getFrontendUrl()}/admin/tasks/${hydrated.id}`,
                }),
            });
        } catch (err) {
            console.error('[Task Service] Failed to send extension request email:', err.message);
        }
    })();

    return hydrated;
};

const reviewTaskExtension = async (taskId, extensionId, payload, actorUserId) => {
    requireUUID(taskId, 'Task ID');
    requireUUID(extensionId, 'Extension Request ID');
    requireUUID(actorUserId, 'Actor user ID');

    const { action, review_notes = null } = payload || {};
    if (!['approved', 'rejected'].includes(action)) {
        const error = new Error('Action must be "approved" or "rejected".');
        error.statusCode = 400;
        throw error;
    }

    if (action === 'rejected' && (!review_notes || !String(review_notes).trim())) {
        const error = new Error('Review notes are required when rejecting an extension request.');
        error.statusCode = 400;
        throw error;
    }

    const { hydrated, requestedById, requestedDueStr } = await withTransaction(async (client) => {
        const taskRes = await client.query(
            `SELECT id, title, due_date, original_due_date, status, created_by
             FROM tasks
             WHERE id = $1
             FOR UPDATE`,
            [taskId]
        );
        const task = taskRes.rows[0];
        if (!task) {
            const error = new Error('Task not found.');
            error.statusCode = 404;
            throw error;
        }

        if (task.created_by !== actorUserId) {
            const error = new Error('Only the task creator can review extension requests.');
            error.statusCode = 403;
            throw error;
        }

        const extRes = await client.query(
            `SELECT * FROM task_extension_requests WHERE id = $1 AND task_id = $2 FOR UPDATE`,
            [extensionId, taskId]
        );
        const ext = extRes.rows[0];
        if (!ext) {
            const error = new Error('Extension request not found.');
            error.statusCode = 404;
            throw error;
        }
        if (ext.status !== 'pending') {
            const error = new Error(`Cannot review an extension request with status "${ext.status}".`);
            error.statusCode = 400;
            throw error;
        }

        const trimmedNotes = review_notes ? String(review_notes).trim() : null;

        await client.query(
            `UPDATE task_extension_requests
             SET status = $1,
                 reviewed_by = $2,
                 reviewed_at = NOW(),
                 review_notes = COALESCE($3, review_notes),
                 updated_at = NOW()
             WHERE id = $4`,
            [action, actorUserId, trimmedNotes, extensionId]
        );

        if (action === 'approved') {
            await client.query(
                `UPDATE tasks
                 SET original_due_date = COALESCE(original_due_date, due_date),
                     due_date = $1,
                     updated_by = $2,
                     updated_at = NOW()
                 WHERE id = $3`,
                [toDateOnlyString(ext.requested_due_date), actorUserId, taskId]
            );
        }

        if (ext.requested_by && ext.requested_by !== actorUserId) {
            const newDueStr = toDateOnlyString(ext.requested_due_date);
            await createNotification({
                userId: ext.requested_by,
                actorId: actorUserId,
                type: action === 'approved' ? 'task_extension_approved' : 'task_extension_rejected',
                title: action === 'approved' ? 'Task Extension Approved' : 'Task Extension Rejected',
                message:
                    action === 'approved'
                        ? `Your extension request for "${task.title}" was approved. New due date: ${newDueStr}.`
                        : `Your extension request for "${task.title}" was rejected.`,
                link: `/admin/tasks/${task.id}`,
                entityType: 'task',
                entityId: task.id
            });
        }

        const fullTask = await fetchTaskWithProject(client, taskId);
        const [hydratedTask] = await hydrateTasks([fullTask], client);
        return {
            hydrated: hydratedTask,
            requestedById: ext.requested_by,
            requestedDueStr: toDateOnlyString(ext.requested_due_date),
        };
    });

    void (async () => {
        try {
            if (!requestedById || requestedById === actorUserId) return;
            const userMap = await getUserContactMap([requestedById, actorUserId]);
            const requester = userMap.get(requestedById);
            const reviewerName = userMap.get(actorUserId)?.display_name || 'Task Creator';
            if (!requester?.email) return;

            const approved = action === 'approved';
            await sendMail({
                to: requester.email,
                subject: `Task Extension ${approved ? 'Approved' : 'Rejected'}: ${hydrated.title}`,
                html: renderEmailTemplate({
                    title: `Task Extension ${approved ? 'Approved' : 'Rejected'}`,
                    subtitle: hydrated.title,
                    greeting: `Hello ${requester.display_name},`,
                    bodyHtml: `<p style="margin:0 0 12px;">${escapeHtml(reviewerName)} has <strong>${approved ? 'approved' : 'rejected'}</strong> your deadline extension request for <strong>${escapeHtml(hydrated.title)}</strong>.</p>`,
                    details: [
                        { label: 'Task', value: hydrated.title },
                        { label: 'Decision', value: approved ? 'Approved' : 'Rejected' },
                        ...(approved ? [{ label: 'New Due Date', value: requestedDueStr }] : []),
                        ...(trimmedNotes ? [{ label: 'Review Notes', value: trimmedNotes }] : []),
                    ],
                    ctaLabel: 'View Task',
                    ctaUrl: `${getFrontendUrl()}/admin/tasks/${hydrated.id}`,
                }),
            });
        } catch (err) {
            console.error('[Task Service] Failed to send extension review email:', err.message);
        }
    })();

    return hydrated;
};

const cancelTaskExtension = async (taskId, extensionId, actorUserId) => {
    requireUUID(taskId, 'Task ID');
    requireUUID(extensionId, 'Extension Request ID');
    requireUUID(actorUserId, 'Actor user ID');

    return withTransaction(async (client) => {
        const extRes = await client.query(
            `SELECT * FROM task_extension_requests WHERE id = $1 AND task_id = $2 FOR UPDATE`,
            [extensionId, taskId]
        );
        const ext = extRes.rows[0];
        if (!ext) {
            const error = new Error('Extension request not found.');
            error.statusCode = 404;
            throw error;
        }
        if (ext.requested_by !== actorUserId) {
            const error = new Error('You can only cancel your own extension request.');
            error.statusCode = 403;
            throw error;
        }
        if (ext.status !== 'pending') {
            const error = new Error(`Cannot cancel an extension request with status "${ext.status}".`);
            error.statusCode = 400;
            throw error;
        }

        await client.query(
            `UPDATE task_extension_requests
             SET status = 'cancelled', updated_at = NOW()
             WHERE id = $1`,
            [extensionId]
        );

        const fullTask = await fetchTaskWithProject(client, taskId);
        const [hydrated] = await hydrateTasks([fullTask], client);
        return hydrated;
    });
};

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
    createTask,
    listTasks,
    getTaskById,
    updateTask,
    requestTaskExtension,
    reviewTaskExtension,
    cancelTaskExtension
};