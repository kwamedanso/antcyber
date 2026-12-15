// services/org/org.service.js
const { query } = require('../../utils/database/connection');

const VALID_UNIT_TYPES = ['tier', 'division', 'department', 'unit'];
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const buildHttpError = (message, statusCode = 400, code = 'BAD_REQUEST') => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
};

const requireValidUuid = (value, label = 'ID') => {
    if (!UUID_REGEX.test(String(value || ''))) {
        throw buildHttpError(`Invalid ${label}.`, 400, 'INVALID_UUID');
    }
};

const listOrgUnits = async (filters = {}) => {
    const { search = '', unit_type = '', is_active = '' } = filters;

    const params = [];
    const conditions = [];

    if (unit_type) {
        if (!VALID_UNIT_TYPES.includes(unit_type)) {
            throw buildHttpError('Invalid unit type.', 400, 'INVALID_UNIT_TYPE');
        }
        params.push(unit_type);
        conditions.push(`ou.unit_type = $${params.length}`);
    }

    if (is_active === 'true' || is_active === 'false' || typeof is_active === 'boolean') {
        params.push(is_active === 'true' || is_active === true);
        conditions.push(`ou.is_active = $${params.length}`);
    }

    if (search && String(search).trim()) {
        params.push(`%${String(search).trim()}%`);
        conditions.push(
            `(ou.code ILIKE $${params.length} OR ou.name ILIKE $${params.length} OR COALESCE(ou.description, '') ILIKE $${params.length})`
        );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const res = await query(
        `SELECT ou.*,
                p.code AS parent_code,
                p.name AS parent_name,
                p.unit_type AS parent_type,
                (
                    SELECT COUNT(*)::int
                    FROM staff_assignments sa
                    WHERE sa.org_unit_id = ou.id
                      AND sa.effective_to IS NULL
                ) AS member_count,
                (
                    SELECT COUNT(*)::int
                    FROM org_units ch
                    WHERE ch.parent_id = ou.id
                ) AS child_count,
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'id', s.id,
                                'staff_id', s.staff_id,
                                'full_name', s.full_name,
                                'rank', s.rank
                            )
                            ORDER BY s.full_name ASC
                        )
                        FROM staff_assignments sa
                        JOIN staffs s ON s.id = sa.staff_id
                        WHERE sa.org_unit_id = ou.id
                          AND sa.is_unit_lead = TRUE
                          AND sa.effective_to IS NULL
                    ),
                    '[]'::json
                ) AS leads
         FROM org_units ou
         LEFT JOIN org_units p ON p.id = ou.parent_id
         ${whereClause}
         ORDER BY
           CASE ou.unit_type
             WHEN 'tier' THEN 1
             WHEN 'division' THEN 2
             WHEN 'department' THEN 3
             ELSE 4
           END ASC,
           ou.name ASC`,
        params
    );

    return res.rows;
};

const getOrgUnitById = async (id) => {
    requireValidUuid(id, 'Organization Unit ID');

    const unitRes = await query(
        `SELECT ou.*,
                p.code AS parent_code,
                p.name AS parent_name,
                p.unit_type AS parent_type
         FROM org_units ou
         LEFT JOIN org_units p ON p.id = ou.parent_id
         WHERE ou.id = $1
         LIMIT 1`,
        [id]
    );

    const unit = unitRes.rows[0];
    if (!unit) {
        throw buildHttpError('Organization unit not found.', 404, 'NOT_FOUND');
    }

    const [childrenRes, membersRes] = await Promise.all([
        query(
            `SELECT id, code, name, unit_type, is_active
             FROM org_units
             WHERE parent_id = $1
             ORDER BY name ASC`,
            [id]
        ),
        query(
            `SELECT sa.id,
                    sa.staff_id AS staff_uuid,
                    s.staff_id,
                    s.full_name,
                    s.rank,
                    s.employment_status,
                    sa.is_primary,
                    sa.is_unit_lead,
                    sa.effective_from,
                    sa.effective_to,
                    sa.reports_to_staff_id,
                    mgr.staff_id AS reports_to_code,
                    mgr.full_name AS reports_to_name
             FROM staff_assignments sa
             JOIN staffs s ON s.id = sa.staff_id
             LEFT JOIN staffs mgr ON mgr.id = sa.reports_to_staff_id
             WHERE sa.org_unit_id = $1
               AND sa.effective_to IS NULL
             ORDER BY sa.is_unit_lead DESC, sa.is_primary DESC, s.full_name ASC`,
            [id]
        ),
    ]);

    return {
        ...unit,
        children: childrenRes.rows,
        members: membersRes.rows,
    };
};

const assertValidParent = async (unitId, parentId) => {
    if (!parentId) return null;
    requireValidUuid(parentId, 'Parent Unit ID');

    if (unitId && parentId === unitId) {
        throw buildHttpError('An organization unit cannot be its own parent.', 400, 'SELF_PARENT');
    }

    const parentCheck = await query(`SELECT id FROM org_units WHERE id = $1 LIMIT 1`, [parentId]);
    if (!parentCheck.rows[0]) {
        throw buildHttpError('Selected parent unit does not exist.', 400, 'PARENT_NOT_FOUND');
    }

    if (unitId) {
        // Prevent hierarchy cycles: parentId cannot be a descendant of unitId
        const cycleRes = await query(
            `WITH RECURSIVE descendants AS (
                SELECT id FROM org_units WHERE parent_id = $1
                UNION ALL
                SELECT u.id FROM org_units u
                INNER JOIN descendants d ON u.parent_id = d.id
             )
             SELECT 1 FROM descendants WHERE id = $2 LIMIT 1`,
            [unitId, parentId]
        );
        if (cycleRes.rows.length > 0) {
            throw buildHttpError(
                'Cannot set parent to a descendant unit (circular hierarchy).',
                400,
                'CIRCULAR_HIERARCHY'
            );
        }
    }

    return parentId;
};

const createOrgUnit = async (payload = {}) => {
    const code = typeof payload.code === 'string' ? payload.code.trim().toUpperCase() : '';
    const name = typeof payload.name === 'string' ? payload.name.trim() : '';
    const unitType = payload.unit_type;
    const parentId = payload.parent_id || null;
    const description = typeof payload.description === 'string' ? payload.description.trim() || null : null;
    const isActive = payload.is_active !== undefined ? Boolean(payload.is_active) : true;

    if (!code || code.length > 30) {
        throw buildHttpError('Unit code is required (max 30 characters).', 400, 'INVALID_CODE');
    }
    if (!name || name.length > 150) {
        throw buildHttpError('Unit name is required (max 150 characters).', 400, 'INVALID_NAME');
    }
    if (!VALID_UNIT_TYPES.includes(unitType)) {
        throw buildHttpError(
            `Unit type must be one of: ${VALID_UNIT_TYPES.join(', ')}.`,
            400,
            'INVALID_UNIT_TYPE'
        );
    }

    const dupCheck = await query(`SELECT id FROM org_units WHERE LOWER(code) = LOWER($1) LIMIT 1`, [code]);
    if (dupCheck.rows.length > 0) {
        throw buildHttpError(`Unit code "${code}" already exists.`, 409, 'DUPLICATE_CODE');
    }

    await assertValidParent(null, parentId);

    const insertRes = await query(
        `INSERT INTO org_units (code, name, unit_type, parent_id, description, is_active)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [code, name, unitType, parentId, description, isActive]
    );

    return getOrgUnitById(insertRes.rows[0].id);
};

const updateOrgUnit = async (id, payload = {}) => {
    requireValidUuid(id, 'Organization Unit ID');

    const existingRes = await query(`SELECT * FROM org_units WHERE id = $1 LIMIT 1`, [id]);
    const existing = existingRes.rows[0];
    if (!existing) {
        throw buildHttpError('Organization unit not found.', 404, 'NOT_FOUND');
    }

    const code =
        payload.code !== undefined
            ? (typeof payload.code === 'string' ? payload.code.trim().toUpperCase() : '')
            : existing.code;
    const name =
        payload.name !== undefined
            ? (typeof payload.name === 'string' ? payload.name.trim() : '')
            : existing.name;
    const unitType = payload.unit_type !== undefined ? payload.unit_type : existing.unit_type;
    const parentId =
        payload.parent_id !== undefined ? (payload.parent_id || null) : existing.parent_id;
    const description =
        payload.description !== undefined
            ? (typeof payload.description === 'string' ? payload.description.trim() || null : null)
            : existing.description;
    const isActive =
        payload.is_active !== undefined ? Boolean(payload.is_active) : existing.is_active;

    if (!code || code.length > 30) {
        throw buildHttpError('Unit code is required (max 30 characters).', 400, 'INVALID_CODE');
    }
    if (!name || name.length > 150) {
        throw buildHttpError('Unit name is required (max 150 characters).', 400, 'INVALID_NAME');
    }
    if (!VALID_UNIT_TYPES.includes(unitType)) {
        throw buildHttpError(
            `Unit type must be one of: ${VALID_UNIT_TYPES.join(', ')}.`,
            400,
            'INVALID_UNIT_TYPE'
        );
    }

    if (code.toLowerCase() !== existing.code.toLowerCase()) {
        const dupCheck = await query(
            `SELECT id FROM org_units WHERE LOWER(code) = LOWER($1) AND id <> $2 LIMIT 1`,
            [code, id]
        );
        if (dupCheck.rows.length > 0) {
            throw buildHttpError(`Unit code "${code}" already exists.`, 409, 'DUPLICATE_CODE');
        }
    }

    await assertValidParent(id, parentId);

    await query(
        `UPDATE org_units
         SET code = $1,
             name = $2,
             unit_type = $3,
             parent_id = $4,
             description = $5,
             is_active = $6,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $7`,
        [code, name, unitType, parentId, description, isActive, id]
    );

    return getOrgUnitById(id);
};

const deleteOrgUnit = async (id) => {
    requireValidUuid(id, 'Organization Unit ID');

    const existingRes = await query(`SELECT id, name FROM org_units WHERE id = $1 LIMIT 1`, [id]);
    if (!existingRes.rows[0]) {
        throw buildHttpError('Organization unit not found.', 404, 'NOT_FOUND');
    }

    const [childCheck, assignCheck] = await Promise.all([
        query(`SELECT COUNT(*)::int AS cnt FROM org_units WHERE parent_id = $1`, [id]),
        query(`SELECT COUNT(*)::int AS cnt FROM staff_assignments WHERE org_unit_id = $1`, [id]),
    ]);

    if ((childCheck.rows[0]?.cnt || 0) > 0) {
        throw buildHttpError(
            'Cannot delete this unit while child units exist. Reassign or remove child units first.',
            409,
            'HAS_CHILDREN'
        );
    }

    if ((assignCheck.rows[0]?.cnt || 0) > 0) {
        throw buildHttpError(
            'Cannot delete this unit while staff assignments reference it. Reassign affected staff first.',
            409,
            'HAS_ASSIGNMENTS'
        );
    }

    await query(`DELETE FROM org_units WHERE id = $1`, [id]);
    return { id };
};

module.exports = {
    VALID_UNIT_TYPES,
    listOrgUnits,
    getOrgUnitById,
    createOrgUnit,
    updateOrgUnit,
    deleteOrgUnit,
};
