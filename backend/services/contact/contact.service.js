// services/contact/contact.service.js
const { query } = require('../../utils/database/connection');
const { validateEmail } = require('../../utils/validators');

const VALID_STATUSES = ['new', 'in_progress', 'resolved', 'archived'];
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const buildHttpError = (message, statusCode = 400, code = 'BAD_REQUEST') => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
};

const normalizeIp = (ip) => {
    if (!ip || typeof ip !== 'string') return null;
    const cleaned = ip.trim();
    // Accept IPv4 or IPv6-mapped IPv4/IPv6 strings safe for PostgreSQL INET
    if (/^[0-9a-fA-F:.]{3,45}$/.test(cleaned)) {
        return cleaned;
    }
    return null;
};

const createContactMessage = async ({
    fullName,
    email,
    serviceInterest,
    message,
    ipAddress = null,
    userAgent = null,
}) => {
    const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanService = typeof serviceInterest === 'string' ? serviceInterest.trim() : '';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (cleanName.length < 2 || cleanName.length > 255) {
        throw buildHttpError('Full name must be between 2 and 255 characters.', 400, 'INVALID_NAME');
    }
    if (!cleanEmail || cleanEmail.length > 255 || !validateEmail(cleanEmail)) {
        throw buildHttpError('Please enter a valid email address.', 400, 'INVALID_EMAIL');
    }
    if (!cleanService || cleanService.length > 150) {
        throw buildHttpError('Please select a service of interest.', 400, 'INVALID_SERVICE');
    }
    if (cleanMessage.length < 5 || cleanMessage.length > 5000) {
        throw buildHttpError('Message must be between 5 and 5000 characters.', 400, 'INVALID_MESSAGE');
    }

    const res = await query(
        `INSERT INTO contact_messages (
            full_name, email, service_interest, message, ip_address, user_agent
        )
        VALUES ($1, $2, $3, $4, $5::inet, $6)
        RETURNING id, full_name, email, service_interest, message, status, created_at`,
        [
            cleanName,
            cleanEmail,
            cleanService,
            cleanMessage,
            normalizeIp(ipAddress),
            typeof userAgent === 'string' ? userAgent.slice(0, 500) : null,
        ]
    );

    return res.rows[0];
};

const listContactMessages = async (filters = {}) => {
    const {
        search,
        status,
        serviceInterest,
        page = 1,
        limit = 20,
    } = filters;

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const offset = (safePage - 1) * safeLimit;

    const params = [];
    const conditions = [];

    if (status) {
        if (!VALID_STATUSES.includes(status)) {
            throw buildHttpError('Invalid status filter.', 400, 'INVALID_STATUS');
        }
        params.push(status);
        conditions.push(`cm.status = $${params.length}`);
    }

    if (serviceInterest) {
        params.push(serviceInterest);
        conditions.push(`cm.service_interest = $${params.length}`);
    }

    if (search && String(search).trim()) {
        params.push(`%${String(search).trim()}%`);
        conditions.push(
            `(cm.full_name ILIKE $${params.length}
              OR cm.email ILIKE $${params.length}
              OR cm.service_interest ILIKE $${params.length}
              OR cm.message ILIKE $${params.length})`
        );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [countRes, statusCountsRes, listRes] = await Promise.all([
        query(
            `SELECT COUNT(*)::int AS total FROM contact_messages cm ${whereClause}`,
            params
        ),
        query(
            `SELECT
                COUNT(*)::int AS all,
                COUNT(*) FILTER (WHERE status = 'new')::int AS new,
                COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
                COUNT(*) FILTER (WHERE status = 'resolved')::int AS resolved,
                COUNT(*) FILTER (WHERE status = 'archived')::int AS archived
             FROM contact_messages`
        ),
        query(
            `SELECT cm.*,
                    COALESCE(s.full_name, u.email) AS responded_by_name
             FROM contact_messages cm
             LEFT JOIN users u ON u.id = cm.responded_by
             LEFT JOIN staffs s ON s.user_id = u.id
             ${whereClause}
             ORDER BY
               CASE WHEN cm.status = 'new' THEN 0 ELSE 1 END ASC,
               cm.created_at DESC
             LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
            [...params, safeLimit, offset]
        ),
    ]);

    const total = countRes.rows[0]?.total || 0;

    return {
        results: listRes.rows,
        counts: statusCountsRes.rows[0] || {
            all: 0,
            new: 0,
            in_progress: 0,
            resolved: 0,
            archived: 0,
        },
        pagination: {
            page: safePage,
            limit: safeLimit,
            total,
            total_pages: Math.ceil(total / safeLimit) || 1,
        },
    };
};

const getContactMessageById = async (id) => {
    if (!UUID_REGEX.test(String(id || ''))) {
        throw buildHttpError('Invalid message ID.', 400, 'INVALID_ID');
    }

    const res = await query(
        `SELECT cm.*,
                COALESCE(s.full_name, u.email) AS responded_by_name
         FROM contact_messages cm
         LEFT JOIN users u ON u.id = cm.responded_by
         LEFT JOIN staffs s ON s.user_id = u.id
         WHERE cm.id = $1
         LIMIT 1`,
        [id]
    );

    if (!res.rows[0]) {
        throw buildHttpError('Contact message not found.', 404, 'NOT_FOUND');
    }

    return res.rows[0];
};

const updateContactMessage = async (id, payload = {}, actorUserId = null) => {
    if (!UUID_REGEX.test(String(id || ''))) {
        throw buildHttpError('Invalid message ID.', 400, 'INVALID_ID');
    }

    const { status, admin_notes } = payload;

    const existing = await getContactMessageById(id);

    const nextStatus = status !== undefined ? status : existing.status;
    if (!VALID_STATUSES.includes(nextStatus)) {
        throw buildHttpError(
            `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
            400,
            'INVALID_STATUS'
        );
    }

    const nextNotes =
        admin_notes !== undefined
            ? (typeof admin_notes === 'string' ? admin_notes.trim() || null : null)
            : existing.admin_notes;

    const shouldStampResponder =
        actorUserId &&
        (nextStatus !== 'new' || nextNotes !== existing.admin_notes);

    const res = await query(
        `UPDATE contact_messages
         SET status = $1,
             admin_notes = $2,
             responded_by = CASE WHEN $3::boolean THEN COALESCE(responded_by, $4::uuid) ELSE responded_by END,
             responded_at = CASE WHEN $3::boolean THEN COALESCE(responded_at, NOW()) ELSE responded_at END,
             updated_at = NOW()
         WHERE id = $5
         RETURNING id`,
        [nextStatus, nextNotes, Boolean(shouldStampResponder), actorUserId, id]
    );

    if (!res.rows[0]) {
        throw buildHttpError('Contact message not found.', 404, 'NOT_FOUND');
    }

    return getContactMessageById(id);
};

const deleteContactMessage = async (id) => {
    if (!UUID_REGEX.test(String(id || ''))) {
        throw buildHttpError('Invalid message ID.', 400, 'INVALID_ID');
    }

    const res = await query(
        `DELETE FROM contact_messages WHERE id = $1 RETURNING id`,
        [id]
    );

    if (!res.rows[0]) {
        throw buildHttpError('Contact message not found.', 404, 'NOT_FOUND');
    }

    return res.rows[0];
};

module.exports = {
    VALID_STATUSES,
    createContactMessage,
    listContactMessages,
    getContactMessageById,
    updateContactMessage,
    deleteContactMessage,
};
