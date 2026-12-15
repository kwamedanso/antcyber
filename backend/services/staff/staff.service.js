// services/staff/staff.service.js
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { query, startTransaction } = require('../../utils/database/connection');
const { 
    assignRoles, 
    assignDirectPermissions, 
    activateUserPortal, 
    deactivateUserPortal,
    hashToken
} = require('../auth/auth.service');
const {
    sendMail,
    renderEmailTemplate,
    getFrontendUrl,
    getAppName,
    escapeHtml,
} = require('../email/email.service');

// ============================================================================
// CONSTANTS
// ============================================================================
const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS) || 12;
const STAFF_ID_PREFIX = process.env.STAFF_ID_PREFIX || 'ANT';

// ============================================================================
// HELPERS
// ============================================================================

const withTransaction = async (callback) => {
    const tx = await startTransaction();
    try {
        const result = await callback(tx.client);
        await tx.commit();
        return result;
    } catch (error) {
        try { await tx.rollback(); } catch (e) { console.error(e); }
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
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (typeof value !== 'string' || !uuidRegex.test(value)) {
        const error = new Error(`${fieldName} must be a valid UUID.`);
        error.statusCode = 400;
        throw error;
    }
    return value;
};

const requireEmail = (value, fieldName = 'Email') => {
    requireValue(value, fieldName);
    const normalized = String(value).trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalized)) {
        const error = new Error(`${fieldName} is invalid.`);
        error.statusCode = 400;
        throw error;
    }
    return normalized;
};

const normalizeDate = (value, fieldName) => {
    if (value === undefined || value === null || value === '') return null;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) {
        const error = new Error(`${fieldName} is not a valid date.`);
        error.statusCode = 400;
        throw error;
    }
    return d.toISOString().slice(0, 10);
};

// ============================================================================
// STAFF ID GENERATOR
// ============================================================================
const generateStaffId = async (client) => {
    // Extract the number part (e.g., '001' becomes 1) and order by it in SQL
    const result = await client.query(
        `SELECT staff_id 
         FROM staffs 
         WHERE staff_id LIKE $1 
         ORDER BY CAST(SUBSTRING(staff_id FROM '([0-9]+)$') AS INTEGER) DESC 
         LIMIT 1`,
        [`${STAFF_ID_PREFIX}-%`]
    );

    let nextNumber = 1;
    if (result.rows.length) {
        const last = result.rows[0].staff_id;
        const parts = last.split('-');
        const seq = parseInt(parts[parts.length - 1], 10);
        if (!Number.isNaN(seq)) {
            nextNumber = seq + 1;
        }
    }
    
    return `${STAFF_ID_PREFIX}-${String(nextNumber).padStart(3, '0')}`;
};

// ============================================================================
// SEARCH INDEX HELPERS
// ============================================================================
const upsertStaffSearchIndex = async (client, staff, contacts = []) => {
    const searchText = [
        staff.staff_id, staff.first_name, staff.middle_name, staff.last_name,
        staff.full_name, staff.title, staff.rank, staff.gender, staff.employment_status
    ].concat(contacts.map(c => c.value))
     .filter(Boolean).join(' ').toLowerCase();

    await client.query(
        `INSERT INTO staffs_search_index (entity_id, search_text, search_vector, is_active, updated_at)
         VALUES ($1, $2, to_tsvector('simple', $2), TRUE, NOW())
         ON CONFLICT (entity_id) DO UPDATE
         SET search_text = EXCLUDED.search_text,
             search_vector = EXCLUDED.search_vector,
             is_active = TRUE,
             updated_at = NOW()`,
        [staff.staff_id, searchText]
    );
};

const upsertUserSearchIndex = async (client, user, staff = null) => {
    const parts = [user.email, user.user_type];
    if (staff) {
        parts.push(staff.staff_id, staff.first_name, staff.middle_name, staff.last_name, staff.full_name);
    }
    const searchText = parts.filter(Boolean).join(' ').toLowerCase();

    await client.query(
        `INSERT INTO users_search_index (entity_type, entity_id, search_text, search_vector, is_active, updated_at)
         VALUES ($1, $2, $3, to_tsvector('simple', $3), TRUE, NOW())
         ON CONFLICT (entity_type, entity_id) DO UPDATE
         SET search_text = EXCLUDED.search_text,
             search_vector = EXCLUDED.search_vector,
             is_active = TRUE,
             updated_at = NOW()`,
        [user.user_type, user.id, searchText]
    );
};

const isUuidString = (val) =>
    typeof val === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val.trim());

const syncStaffAssignments = async (client, staffRow, assignments, actorUserId) => {
    const cleanList = Array.isArray(assignments) ? assignments : [];

    let activePrimaryCount = 0;
    const normalizedRows = [];

    for (const item of cleanList) {
        const orgUnitId = item?.org_unit_id;
        if (!isUuidString(orgUnitId)) {
            const err = new Error('Each division/unit assignment requires a valid organization unit.');
            err.statusCode = 400;
            throw err;
        }

        const unitRes = await client.query(
            `SELECT id FROM org_units WHERE id = $1 LIMIT 1`,
            [orgUnitId]
        );
        if (!unitRes.rows[0]) {
            const err = new Error('Selected division/unit does not exist.');
            err.statusCode = 400;
            throw err;
        }

        let reportsToUuid = null;
        if (item.reports_to_staff_id) {
            const mgrRes = isUuidString(item.reports_to_staff_id)
                ? await client.query(`SELECT id FROM staffs WHERE id = $1 LIMIT 1`, [item.reports_to_staff_id])
                : await client.query(`SELECT id FROM staffs WHERE staff_id = $1 LIMIT 1`, [item.reports_to_staff_id]);

            if (!mgrRes.rows[0]) {
                const err = new Error('Selected reporting head does not exist.');
                err.statusCode = 400;
                throw err;
            }
            reportsToUuid = mgrRes.rows[0].id;

            if (reportsToUuid === staffRow.id) {
                const err = new Error('A staff member cannot be assigned as their own reporting head.');
                err.statusCode = 400;
                throw err;
            }
        }

        const isPrimary = item.is_primary !== undefined ? Boolean(item.is_primary) : true;
        const isUnitLead = Boolean(item.is_unit_lead);
        const effectiveFrom = item.effective_from ? normalizeDate(item.effective_from, 'Effective from date') : null;
        const effectiveTo = item.effective_to ? normalizeDate(item.effective_to, 'Effective to date') : null;

        if (effectiveFrom && effectiveTo && effectiveTo < effectiveFrom) {
            const err = new Error('Effective to date cannot be earlier than effective from date.');
            err.statusCode = 400;
            throw err;
        }

        if (isPrimary && !effectiveTo) {
            activePrimaryCount++;
            if (activePrimaryCount > 1) {
                const err = new Error('A staff member can only have one active primary division/unit assignment.');
                err.statusCode = 400;
                throw err;
            }
        }

        normalizedRows.push({
            orgUnitId,
            reportsToUuid,
            isPrimary,
            isUnitLead,
            effectiveFrom,
            effectiveTo,
        });
    }

    await client.query(`DELETE FROM staff_assignments WHERE staff_id = $1`, [staffRow.id]);

    for (const row of normalizedRows) {
        await client.query(
            `INSERT INTO staff_assignments
                (staff_id, org_unit_id, reports_to_staff_id, is_primary, is_unit_lead,
                 effective_from, effective_to, updated_by)
             VALUES ($1, $2, $3, $4, $5, COALESCE($6::date, CURRENT_DATE), $7::date, $8)`,
            [
                staffRow.id,
                row.orgUnitId,
                row.reportsToUuid,
                row.isPrimary,
                row.isUnitLead,
                row.effectiveFrom,
                row.effectiveTo,
                actorUserId,
            ]
        );
    }
};

// ============================================================================
// CREATE STAFF (The Master Function)
// ============================================================================
const createStaff = async (payload, metaData = {}) => {
    const {
        email, first_name, middle_name = null, last_name,
        date_of_birth = null, gender = null, title = null,
        employment_date = null, employment_status = 'active', religion_id = null,
        user_type = 'employee', rank = null, staff_id,
        
        contacts = [], identifications = [], addresses = [], education = [],
        assignments = [],
        role_ids = [], permission_ids = []
    } = payload;

    const { actor_user_id: actorUserId } = metaData;

    requireUUID(actorUserId, 'Actor User ID');
    const normalizedEmail = requireEmail(email, 'Email');
    requireValue(first_name, 'First name');
    requireValue(last_name, 'Last name');

    if (!['employee', 'external'].includes(user_type)) {
        const error = new Error('user_type must be "employee" or "external".');
        error.statusCode = 400;
        throw error;
    }

    // ------------------------------------------------------------------
    // 1. Generate Default Password
    // ------------------------------------------------------------------
    const firstInitial = first_name.trim().charAt(0).toUpperCase();
    const secondChar = last_name.trim().charAt(0).toUpperCase(); // e.g. John Doe -> Jo123$
    const otherLastNameChar = last_name.trim().slice(1).toLowerCase(); // e.g. John Doe -> JDoe123$
    const defaultPassword = `${firstInitial}${secondChar}${otherLastNameChar}123$`;
    const passwordHash = await bcrypt.hash(defaultPassword, BCRYPT_ROUNDS);

    // ------------------------------------------------------------------
    // 2. Preflight — email must be unique
    // ------------------------------------------------------------------
    const existing = await query(`SELECT id FROM users WHERE email = $1 LIMIT 1`, [normalizedEmail]);
    if (existing.rows.length) {
        const error = new Error('A user with this email already exists.');
        error.statusCode = 409;
        throw error;
    }

    // ------------------------------------------------------------------
    // 3. Run the write side inside a single transaction.
    // ------------------------------------------------------------------
    const result = await withTransaction(async (client) => {
        // 3a. users row
        const userInsert = await client.query(
            `INSERT INTO users
                (email, password_hash, user_type, must_change_password, is_active, updated_by)
             VALUES ($1, $2, $3, TRUE, TRUE, $4)
             RETURNING id, email, user_type, is_active, created_at`,
            [normalizedEmail, passwordHash, user_type, actorUserId]
        );
        const user = userInsert.rows[0];

        // 3b. staff_id resolution

        // 3c. staffs row
        const staffInsert = await client.query(
            `INSERT INTO staffs
                (user_id, staff_id, first_name, middle_name, last_name,
                 date_of_birth, gender, title, rank, employment_date, employment_status, religion_id, updated_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
             RETURNING *`,
            [
                user.id, staff_id, first_name.trim(), middle_name?.trim() || null, last_name.trim(),
                normalizeDate(date_of_birth, 'Date of birth'), gender, title, rank,
                normalizeDate(employment_date, 'Employment date'), employment_status, religion_id || null, actorUserId
            ]
        );
        const staff = staffInsert.rows[0];

        // 3d. Primary Email Contact
        await client.query(
            `INSERT INTO staff_contacts (staff_id, contact_type, value, is_primary, is_verified)
             VALUES ($1, 'email', $2, TRUE, TRUE)`,
            [staff_id, normalizedEmail]
        );

        // 3e. Additional Contacts
        for (const c of contacts) {
            requireValue(c.value, 'Contact value');
            requireValue(c.contact_type, 'Contact type');
            await client.query(
                `INSERT INTO staff_contacts (staff_id, contact_type, value, is_primary, is_verified)
                 VALUES ($1, $2, $3, $4, $5)`,
                [staff_id, c.contact_type, c.value, c.is_primary || false, c.is_verified || false]
            );
        }

        // 3f. Identifications
        for (const idn of identifications) {
            requireValue(idn.id_type, 'ID Type');
            requireValue(idn.id_number, 'ID Number');
            await client.query(
                `INSERT INTO staff_identifications
                    (staff_id, id_type, id_number, issue_date, expiry_date, is_verified, notes, updated_by)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                [staff_id, idn.id_type, idn.id_number, normalizeDate(idn.issue_date), normalizeDate(idn.expiry_date), idn.is_verified || false, idn.notes || null, actorUserId]
            );
        }

        // 3g. Addresses
        for (const addr of addresses) {
            requireValue(addr.address_type, 'Address type');
            await client.query(
                `INSERT INTO staff_addresses
                    (staff_id, address_type, address, city, region, country, postal_code, notes, updated_by)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                [staff_id, addr.address_type, addr.address, addr.city, addr.region, addr.country, addr.postal_code, addr.notes || null, actorUserId]
            );
        }

        // 3h. Education
        for (const edu of education) {
            requireValue(edu.qualification_type, 'Qualification type');
            requireValue(edu.qualification_name, 'Qualification name');
            requireValue(edu.institution_name, 'Institution name');
            await client.query(
                `INSERT INTO staff_education
                    (staff_id, qualification_type, qualification_name, institution_name, start_year, end_year, grade_obtained, is_verified, document_url)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                [staff_id, edu.qualification_type, edu.qualification_name, edu.institution_name, edu.start_year || null, edu.end_year || null, edu.grade_obtained || null, edu.is_verified || false, edu.document_url || null]
            );
        }

        // 3h2. Organizational Unit & Reporting Head Assignments
        if (Array.isArray(assignments) && assignments.length > 0) {
            await syncStaffAssignments(client, staff, assignments, actorUserId);
        }

        // 3i. Search Indexes
        await upsertStaffSearchIndex(client, staff);
        await upsertUserSearchIndex(client, user, staff);

        // 3j. Issue password setup token for welcome email
        const setupToken = crypto.randomBytes(32).toString('hex');
        const setupTokenHash = hashToken(setupToken);
        const setupExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await client.query(
            `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
             VALUES ($1, $2, $3)`,
            [user.id, setupTokenHash, setupExpiresAt]
        );

        return { user, staff, defaultPassword, setupToken };
    });

    // Send onboarding link to set/update password (non-blocking if SMTP fails)
    try {
        const setupUrl = `${getFrontendUrl()}/set-password?token=${encodeURIComponent(result.setupToken)}`;
        const appName = getAppName();
        await sendMail({
            to: normalizedEmail,
            subject: `Welcome to ${appName} — Set Up Your Password`,
            html: renderEmailTemplate({
                title: `Welcome to ${appName}`,
                subtitle: 'Your portal account has been created',
                greeting: `Hello ${result.staff.full_name || result.staff.first_name},`,
                bodyHtml: `<p style="margin:0 0 12px;">Your staff profile (<strong>${escapeHtml(result.staff.staff_id)}</strong>) has been created on ${escapeHtml(appName)}. Click the button below to set your password and access the portal.</p>`,
                details: [
                    { label: 'Staff ID', value: result.staff.staff_id },
                    { label: 'Login Email', value: normalizedEmail },
                ],
                ctaLabel: 'Set Up Your Password',
                ctaUrl: setupUrl,
                footerNote: 'This setup link expires in 24 hours. If it expires, you can request a new link from Forgot Password on the login page.',
            }),
        });
    } catch (mailError) {
        console.error(`[Staff Service] Welcome setup email failed for ${normalizedEmail}:`, mailError);
    }

    // ------------------------------------------------------------------
    // 4. Assign Roles & Permissions (Outside main transaction, non-fatal)
    // ------------------------------------------------------------------
    if (Array.isArray(role_ids) && role_ids.length > 0) {
        try {
            await assignRoles(result.user.id, role_ids);
        } catch (error) {
            console.error(`[Staff Service] Role assignment failed for ${result.user.id}:`, error);
        }
    }

     if (payload.permission_overrides) {
        const userId = result.user.id;
        try {
            const { granted, denied } = payload.permission_overrides;
            
            // 1. Clear existing overrides
            await query(`DELETE FROM user_permissions WHERE user_id = $1`, [userId]);
            
            // 2. Insert explicit grants
            if (granted && granted.length > 0) {
                await assignDirectPermissions(userId, granted, true, actorUserId);
            }
            
            // 3. Insert explicit denies
            if (denied && denied.length > 0) {
                await assignDirectPermissions(userId, denied, false, actorUserId);
            }
        } catch (error) {
            console.error(`[Staff Service] Permission override failed for ${userId}:`, error);
        }
    }

    // ------------------------------------------------------------------
    // 5. Response
    // ------------------------------------------------------------------
    return {
        user: result.user,
        staff: result.staff,
        defaultPassword
    };
};

// ============================================================================
// UPDATE STAFF
// ============================================================================
const updateStaff = async (staffId, payload, metaData = {}) => {
    const { actor_user_id: actorUserId } = metaData;
    requireUUID(actorUserId, 'Actor User ID');
    requireValue(staffId, 'Staff ID');

    const {
        staff_id: newStaffId, 
        first_name, middle_name, last_name, date_of_birth, gender, title, rank,
        employment_date, employment_status, religion_id,
        contacts, identifications, addresses, education, assignments,
        role_ids
    } = payload;

    // 1. Update core staff details in a transaction
    const updatedStaff = await withTransaction(async (client) => {
        // Fetch existing staff to compare
        const existing = await client.query(`SELECT * FROM staffs WHERE staff_id = $1 FOR UPDATE`, [staffId]);
        if (!existing.rows.length) {
            const error = new Error('Staff not found.');
            error.statusCode = 404;
            throw error;
        }

        const existingStaff = existing.rows[0];
        const targetStaffId = newStaffId || staffId; 
        const isIdChanging = targetStaffId !== existingStaff.staff_id;

        // Check for duplicate ID if it's changing
        if (isIdChanging) {
            const duplicateCheck = await client.query(`SELECT id FROM staffs WHERE staff_id = $1`, [targetStaffId]);
            if (duplicateCheck.rows.length > 0) {
                const error = new Error(`Staff ID "${targetStaffId}" is already in use.`);
                error.statusCode = 409;
                throw error;
            }
            
            // 🔥 CRITICAL FIX: Delete the old search index BEFORE updating the staff_id
            // This prevents the foreign key constraint violation.
            await client.query(`DELETE FROM staffs_search_index WHERE entity_id = $1`, [existingStaff.staff_id]);
        }

        const sets = [];
        const params = [];
        const push = (col, val) => {
            params.push(val);
            sets.push(`${col} = $${params.length}`);
        };

        if (isIdChanging) push('staff_id', targetStaffId);

        if (first_name !== undefined) push('first_name', first_name.trim());
        if (middle_name !== undefined) push('middle_name', middle_name?.trim() || null);
        if (last_name !== undefined) push('last_name', last_name.trim());
        if (date_of_birth !== undefined) push('date_of_birth', normalizeDate(date_of_birth));
        if (gender !== undefined) push('gender', gender);
        if (title !== undefined) push('title', title);
        if (rank !== undefined) push('rank', rank);
        if (employment_date !== undefined) push('employment_date', normalizeDate(employment_date));
        if (employment_status !== undefined) push('employment_status', employment_status);
        if (religion_id !== undefined) push('religion_id', religion_id);

        params.push(actorUserId);
        sets.push(`updated_by = $${params.length}`);
        sets.push('updated_at = NOW()');

        params.push(existingStaff.staff_id);
        const updateResult = await client.query(
            `UPDATE staffs SET ${sets.join(', ')} WHERE staff_id = $${params.length} RETURNING *`,
            params
        );

        const staff = updateResult.rows[0];

        // ---------------------------------------------------------
        // Handle Related Tables
        // ---------------------------------------------------------
        if (Array.isArray(contacts)) {
            await syncStaffContacts(client, targetStaffId, contacts);
        }

        if (Array.isArray(identifications)) {
            await syncStaffIdentifications(client, targetStaffId, identifications, actorUserId);
        }

        if (Array.isArray(addresses)) {
            await syncStaffAddresses(client, targetStaffId, addresses, actorUserId);
        }

        if (Array.isArray(education)) {
            await client.query(`DELETE FROM staff_education WHERE staff_id = $1`, [targetStaffId]);
            for (const edu of education) {
                await client.query(
                    `INSERT INTO staff_education
                        (staff_id, qualification_type, qualification_name, institution_name, start_year, end_year, grade_obtained, is_verified, document_url)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                    [targetStaffId, edu.qualification_type, edu.qualification_name, edu.institution_name, edu.start_year || null, edu.end_year || null, edu.grade_obtained || null, edu.is_verified || false, edu.document_url || null]
                );
            }
        }

        if (Array.isArray(assignments)) {
            await syncStaffAssignments(client, staff, assignments, actorUserId);
        }

        // ---------------------------------------------------------
        // Recreate Search Index
        // ---------------------------------------------------------
        // Now that the staff_id is updated and related data is saved, we safely upsert the index.
        await upsertStaffSearchIndex(client, staff);

        return staff;
    });

    // 2. Update Roles & Permissions
    const userId = updatedStaff.user_id;
    
    if (Array.isArray(role_ids)) {
        try {
            await query(`DELETE FROM user_roles WHERE user_id = $1`, [userId]);
            if (role_ids.length > 0) {
                await assignRoles(userId, role_ids);
            }
        } catch (error) {
            console.error(`[Staff Service] Role update failed for ${userId}:`, error);
        }
    }

    if (payload.permission_overrides) {
        try {
            const { granted, denied } = payload.permission_overrides;
            await query(`DELETE FROM user_permissions WHERE user_id = $1`, [userId]);
            
            if (granted && granted.length > 0) {
                await assignDirectPermissions(userId, granted, true, actorUserId);
            }
            
            if (denied && denied.length > 0) {
                await assignDirectPermissions(userId, denied, false, actorUserId);
            }
        } catch (error) {
            console.error(`[Staff Service] Permission override failed for ${userId}:`, error);
        }
    }

    return updatedStaff;
};

// ============================================================================
// DELETE STAFF
// ============================================================================
const deleteStaff = async (staffId, actorUserId) => {
    requireValue(staffId, 'Staff ID');
    requireUUID(actorUserId, 'Actor User ID');

    return withTransaction(async (client) => {
        // Get user_id to delete the user as well
        const staffResult = await client.query(`SELECT user_id FROM staffs WHERE staff_id = $1`, [staffId]);
        if (!staffResult.rows.length) {
            const error = new Error('Staff not found.');
            error.statusCode = 404;
            throw error;
        }
        const userId = staffResult.rows[0].user_id;

        // Delete user (CASCADE will delete staff, contacts, addresses, etc.)
        // Note: If tasks/projects are assigned to this user, the DB will either 
        // cascade delete them (if ON DELETE CASCADE) or block the delete (if ON DELETE RESTRICT).
        await client.query(`DELETE FROM users WHERE id = $1`, [userId]);

        return true;
    });
};

// ============================================================================
// GET STAFF DETAILS
// ============================================================================
// const getStaffById = async (staffId) => {
//     requireValue(staffId, 'Staff ID');

//     const result = await query(
//         `SELECT s.*, u.email, u.user_type, u.is_active,
//                 COALESCE(
//                     (SELECT json_agg(c) FROM staff_contacts c WHERE c.staff_id = s.staff_id), '[]'
//                 ) as contacts,
//                 COALESCE(
//                     (SELECT json_agg(i) FROM staff_identifications i WHERE i.staff_id = s.staff_id), '[]'
//                 ) as identifications,
//                 COALESCE(
//                     (SELECT json_agg(a) FROM staff_addresses a WHERE a.staff_id = s.staff_id), '[]'
//                 ) as addresses,
//                 COALESCE(
//                     (SELECT json_agg(e) FROM staff_education e WHERE e.staff_id = s.staff_id), '[]'
//                 ) as education
//          FROM staffs s
//          JOIN users u ON u.id = s.user_id
//          WHERE s.staff_id = $1`,
//         [staffId]
//     );

//     if (!result.rows.length) return null;
//     return result.rows[0];
// };


// services/staff/staff.service.js

const getStaffById = async (staffId) => {
    requireValue(staffId, 'Staff ID');

    const result = await query(
        `SELECT s.*, u.email, u.user_type, u.is_active,
                COALESCE(
                    (SELECT json_agg(c ORDER BY c.is_primary DESC) FROM staff_contacts c WHERE c.staff_id = s.staff_id), '[]'
                ) as contacts,
                COALESCE(
                    (SELECT json_agg(i) FROM staff_identifications i WHERE i.staff_id = s.staff_id), '[]'
                ) as identifications,
                COALESCE(
                    (SELECT json_agg(a) FROM staff_addresses a WHERE a.staff_id = s.staff_id), '[]'
                ) as addresses,
                COALESCE(
                    (SELECT json_agg(e) FROM staff_education e WHERE e.staff_id = s.staff_id), '[]'
                ) as education,
                COALESCE(
                    (SELECT json_agg(ur.role_id) FROM user_roles ur WHERE ur.user_id = u.id), '[]'
                ) as role_ids,
                COALESCE(
                    (SELECT json_agg(up.permission_id) FROM user_permissions up WHERE up.user_id = u.id AND up.granted = TRUE), '[]'
                ) as permission_ids,
                COALESCE(
                    (SELECT json_agg(
                        json_build_object(
                            'id', sa.id,
                            'org_unit_id', sa.org_unit_id,
                            'org_unit_code', ou.code,
                            'org_unit_name', ou.name,
                            'org_unit_type', ou.unit_type,
                            'reports_to_staff_id', sa.reports_to_staff_id,
                            'reports_to_code', mgr.staff_id,
                            'reports_to_name', mgr.full_name,
                            'is_primary', sa.is_primary,
                            'is_unit_lead', sa.is_unit_lead,
                            'effective_from', sa.effective_from,
                            'effective_to', sa.effective_to
                        )
                        ORDER BY sa.is_primary DESC, sa.effective_to NULLS FIRST, sa.effective_from DESC
                    )
                    FROM staff_assignments sa
                    JOIN org_units ou ON ou.id = sa.org_unit_id
                    LEFT JOIN staffs mgr ON mgr.id = sa.reports_to_staff_id
                    WHERE sa.staff_id = s.id), '[]'
                ) as assignments
         FROM staffs s
         JOIN users u ON u.id = s.user_id
         WHERE s.staff_id = $1`,
        [staffId]
    );

    if (!result.rows.length) return null;
    return result.rows[0];
};

// ============================================================================
// PORTAL ACCESS WRAPPERS
// ============================================================================
const togglePortalAccess = async (userId, isActive, actorUserId) => {
    if (isActive) {
        return await activateUserPortal(userId, actorUserId);
    } else {
        return await deactivateUserPortal(userId, actorUserId);
    }
};

// ============================================================================
// LIST STAFF
// ============================================================================
const listStaff = async (filters = {}, pagination = {}) => {
    const { 
        search = null, 
        employment_status = null, 
        user_type = null,
        is_active = null 
    } = filters;

    const limit = Math.min(Math.max(Number(pagination.limit) || 10, 1), 100);
    const page = Math.max(Number(pagination.page) || 1, 1);
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    // 1. Text Search (Name, Email, Staff ID)
    if (search) {
        params.push(`%${String(search).trim().toLowerCase()}%`);
        conditions.push(
            `(
                LOWER(s.full_name) LIKE $${params.length}
                OR LOWER(s.staff_id) LIKE $${params.length}
                OR LOWER(u.email) LIKE $${params.length}
            )`
        );
    }

    // 2. Employment Status Filter (active, suspended, retired, etc.)
    if (employment_status) {
        params.push(employment_status);
        conditions.push(`s.employment_status = $${params.length}`);
    }

    // 3. User Type Filter (employee, external)
    if (user_type) {
        params.push(user_type);
        conditions.push(`u.user_type = $${params.length}`);
    }

    // 4. Portal Access Filter (Active/Inactive)
    if (is_active !== null && is_active !== undefined) {
        params.push(is_active === 'true' || is_active === true);
        conditions.push(`u.is_active = $${params.length}`);
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

    // Count query
    const countResult = await query(
        `SELECT COUNT(*)::int AS total 
         FROM staffs s
         JOIN users u ON u.id = s.user_id
         ${whereClause}`,
        params
    );
    const total = countResult.rows[0]?.total || 0;

    // Fetch page
    const listParams = [...params, limit, offset];
    const listResult = await query(
        `SELECT s.id, s.staff_id, s.first_name, s.middle_name, s.last_name, s.full_name,
                s.date_of_birth, s.gender, s.title, s.rank, s.employment_date, s.employment_status,
                u.id AS user_id, u.email, u.user_type, u.is_active,
                pou.id AS org_unit_id, pou.code AS org_unit_code, pou.name AS org_unit_name,
                pmgr.id AS reports_to_staff_id, pmgr.full_name AS reports_to_name,
                psa.is_unit_lead
         FROM staffs s
         JOIN users u ON u.id = s.user_id
         LEFT JOIN staff_assignments psa ON psa.staff_id = s.id AND psa.is_primary = TRUE AND psa.effective_to IS NULL
         LEFT JOIN org_units pou ON pou.id = psa.org_unit_id
         LEFT JOIN staffs pmgr ON pmgr.id = psa.reports_to_staff_id
         ${whereClause}
         ORDER BY COALESCE(s.full_name, u.email) ASC
         LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
        listParams
    );

    return {
        results: listResult.rows,
        pagination: {
            total,
            page,
            limit,
            total_pages: Math.ceil(total / limit) || 1
        }
    };
};

const buildHttpError = (message, statusCode = 400, code = 'BAD_REQUEST') => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
};

const syncStaffContacts = async (client, staffId, contacts, options = {}) => {
    const { preservePrimaryEmail = false, preserveVerification = false } = options;

    let existingVerifiedMap = new Map();
    if (preserveVerification) {
        const existingRes = await client.query(
            `SELECT contact_type, value, is_verified FROM staff_contacts WHERE staff_id = $1`,
            [staffId]
        );
        existingVerifiedMap = new Map(
            existingRes.rows.map((r) => [`${r.contact_type}:${r.value}`, Boolean(r.is_verified)])
        );
    }

    if (preservePrimaryEmail) {
        await client.query(
            `DELETE FROM staff_contacts
             WHERE staff_id = $1
               AND NOT (contact_type = 'email' AND is_primary = TRUE)`,
            [staffId]
        );
    } else {
        await client.query(`DELETE FROM staff_contacts WHERE staff_id = $1`, [staffId]);
    }

    for (const c of contacts) {
        const contactType = c.contact_type;
        const value = typeof c.value === 'string' ? c.value.trim() : c.value;

        if (!contactType || !value) {
            throw buildHttpError('Each contact requires a contact type and value.', 400, 'INVALID_CONTACT');
        }

        if (preservePrimaryEmail && contactType === 'email' && c.is_primary) {
            throw buildHttpError('Primary login email cannot be changed from your profile.', 400, 'EMAIL_IMMUTABLE');
        }

        const isPrimary = preservePrimaryEmail && contactType === 'email' ? false : Boolean(c.is_primary);
        const isVerified = preserveVerification
            ? existingVerifiedMap.get(`${contactType}:${value}`) || false
            : Boolean(c.is_verified);

        await client.query(
            `INSERT INTO staff_contacts (staff_id, contact_type, value, is_primary, is_verified)
             VALUES ($1, $2, $3, $4, $5)`,
            [staffId, contactType, value, isPrimary, isVerified]
        );
    }
};

const syncStaffIdentifications = async (client, staffId, identifications, actorUserId, options = {}) => {
    const { preserveVerification = false } = options;

    let existingByType = new Map();
    if (preserveVerification) {
        const existingRes = await client.query(
            `SELECT id_type, id_number, is_verified, verified_by, verified_at
             FROM staff_identifications
             WHERE staff_id = $1`,
            [staffId]
        );
        existingByType = new Map(existingRes.rows.map((r) => [r.id_type, r]));
    }

    const seenTypes = new Set();
    await client.query(`DELETE FROM staff_identifications WHERE staff_id = $1`, [staffId]);

    for (const idn of identifications) {
        const idType = idn.id_type;
        const idNumber = typeof idn.id_number === 'string' ? idn.id_number.trim() : '';

        if (!idType || !idNumber) {
            throw buildHttpError('Each identification requires a type and ID number.', 400, 'INVALID_IDENTIFICATION');
        }
        if (seenTypes.has(idType)) {
            throw buildHttpError(`Duplicate identification type "${idType}" is not allowed.`, 400, 'DUPLICATE_IDENTIFICATION');
        }
        seenTypes.add(idType);

        const existing = existingByType.get(idType);
        const unchangedNumber = existing && existing.id_number === idNumber;
        const isVerified = preserveVerification
            ? (unchangedNumber ? Boolean(existing.is_verified) : false)
            : Boolean(idn.is_verified);
        const verifiedBy = preserveVerification && unchangedNumber ? existing.verified_by : null;
        const verifiedAt = preserveVerification && unchangedNumber ? existing.verified_at : null;

        await client.query(
            `INSERT INTO staff_identifications
                (staff_id, id_type, id_number, issue_date, expiry_date, is_verified, verified_by, verified_at, notes, updated_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
                staffId,
                idType,
                idNumber,
                normalizeDate(idn.issue_date),
                normalizeDate(idn.expiry_date),
                isVerified,
                verifiedBy,
                verifiedAt,
                idn.notes?.trim() || null,
                actorUserId,
            ]
        );
    }
};

const syncStaffAddresses = async (client, staffId, addresses, actorUserId) => {
    const seenTypes = new Set();
    await client.query(`DELETE FROM staff_addresses WHERE staff_id = $1`, [staffId]);

    for (const addr of addresses) {
        const addressType = addr.address_type;
        const address = typeof addr.address === 'string' ? addr.address.trim() : '';
        const city = typeof addr.city === 'string' ? addr.city.trim() : '';
        const region = typeof addr.region === 'string' ? addr.region.trim() : '';
        const country = typeof addr.country === 'string' ? addr.country.trim() : '';
        const postalCode = typeof addr.postal_code === 'string' ? addr.postal_code.trim() : '';

        if (!addressType || !address || !city || !region || !country || !postalCode) {
            throw buildHttpError(
                'Each address requires address type, street address, city, region, country, and postal code.',
                400,
                'INVALID_ADDRESS'
            );
        }
        if (postalCode.length > 10) {
            throw buildHttpError('Postal code must be 10 characters or fewer.', 400, 'INVALID_POSTAL_CODE');
        }
        if (seenTypes.has(addressType)) {
            throw buildHttpError(`Duplicate address type "${addressType}" is not allowed.`, 400, 'DUPLICATE_ADDRESS');
        }
        seenTypes.add(addressType);

        await client.query(
            `INSERT INTO staff_addresses
                (staff_id, address_type, address, city, region, country, postal_code, notes, updated_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
                staffId,
                addressType,
                address,
                city,
                region,
                country,
                postalCode,
                addr.notes?.trim() || null,
                actorUserId,
            ]
        );
    }
};

// ============================================================================
// SELF-SERVICE OWN PROFILE
// ============================================================================
const getOwnStaffProfile = async (userId) => {
    requireUUID(userId, 'User ID');

    const staffRes = await query(
        `SELECT staff_id FROM staffs WHERE user_id = $1 LIMIT 1`,
        [userId]
    );

    if (!staffRes.rows.length) {
        return null;
    }

    return getStaffById(staffRes.rows[0].staff_id);
};

const updateOwnStaffProfile = async (userId, payload = {}) => {
    requireUUID(userId, 'User ID');

    // Explicitly block updating immutable/HR-managed fields from self-service profile
    if (
        Object.prototype.hasOwnProperty.call(payload, 'staff_id') ||
        Object.prototype.hasOwnProperty.call(payload, 'email')
    ) {
        throw buildHttpError('Staff ID and email cannot be updated from your profile.', 400, 'IMMUTABLE_FIELDS');
    }

    const {
        first_name,
        middle_name,
        last_name,
        date_of_birth,
        gender,
        title,
        rank,
        religion_id,
        contacts,
        identifications,
        addresses,
    } = payload;

    const targetStaffId = await withTransaction(async (client) => {
        const existing = await client.query(
            `SELECT * FROM staffs WHERE user_id = $1 FOR UPDATE`,
            [userId]
        );

        if (!existing.rows.length) {
            throw buildHttpError('Staff profile not found for this account.', 404, 'PROFILE_NOT_FOUND');
        }

        const existingStaff = existing.rows[0];
        const sets = [];
        const params = [];
        const push = (col, val) => {
            params.push(val);
            sets.push(`${col} = $${params.length}`);
        };

        if (first_name !== undefined) {
            const trimmed = typeof first_name === 'string' ? first_name.trim() : '';
            if (!trimmed) throw buildHttpError('First name cannot be empty.', 400, 'INVALID_FIRST_NAME');
            push('first_name', trimmed);
        }
        if (middle_name !== undefined) {
            push('middle_name', typeof middle_name === 'string' ? middle_name.trim() || null : null);
        }
        if (last_name !== undefined) {
            const trimmed = typeof last_name === 'string' ? last_name.trim() : '';
            if (!trimmed) throw buildHttpError('Last name cannot be empty.', 400, 'INVALID_LAST_NAME');
            push('last_name', trimmed);
        }
        if (date_of_birth !== undefined) {
            push('date_of_birth', date_of_birth ? normalizeDate(date_of_birth) : null);
        }
        if (gender !== undefined) {
            if (gender !== null && gender !== '' && !['male', 'female'].includes(gender)) {
                throw buildHttpError('Invalid gender value.', 400, 'INVALID_GENDER');
            }
            push('gender', gender || null);
        }
        if (title !== undefined) {
            push('title', typeof title === 'string' ? title.trim() || null : null);
        }
        if (rank !== undefined) {
            push('rank', typeof rank === 'string' ? rank.trim() || null : null);
        }
        if (religion_id !== undefined) {
            if (religion_id !== null && religion_id !== '') {
                requireUUID(religion_id, 'Religion ID');
            }
            push('religion_id', religion_id || null);
        }

        let updatedStaff = existingStaff;
        if (sets.length > 0) {
            params.push(userId);
            sets.push(`updated_by = $${params.length}`);
            sets.push('updated_at = NOW()');
            params.push(existingStaff.staff_id);

            const updateResult = await client.query(
                `UPDATE staffs SET ${sets.join(', ')} WHERE staff_id = $${params.length} RETURNING *`,
                params
            );
            updatedStaff = updateResult.rows[0];
        }

        if (Array.isArray(contacts)) {
            await syncStaffContacts(client, existingStaff.staff_id, contacts, {
                preservePrimaryEmail: true,
                preserveVerification: true,
            });
        }

        if (Array.isArray(identifications)) {
            await syncStaffIdentifications(client, existingStaff.staff_id, identifications, userId, {
                preserveVerification: true,
            });
        }

        if (Array.isArray(addresses)) {
            await syncStaffAddresses(client, existingStaff.staff_id, addresses, userId);
        }

        await upsertStaffSearchIndex(client, updatedStaff);
        return existingStaff.staff_id;
    });

    return getStaffById(targetStaffId);
};

module.exports = {
    createStaff,
    updateStaff,
    deleteStaff,
    getStaffById,
    getOwnStaffProfile,
    updateOwnStaffProfile,
    togglePortalAccess,
    listStaff,
};