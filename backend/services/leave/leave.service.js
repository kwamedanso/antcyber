// services/leave/leave.service.js
const { query, startTransaction } = require('../../utils/database/connection');
const {
  sendMail,
  sendBulkMail,
  renderEmailTemplate,
  getFrontendUrl,
  escapeHtml,
} = require('../email/email.service');

const loadLeaveEmailContext = async (leaveRequestId) => {
  const res = await query(
    `SELECT lr.id, lr.staff_id, lr.start_date, lr.end_date, lr.total_days, lr.reason,
            lr.status, lr.review_notes, lr.reviewed_by,
            s.id AS staff_uuid, s.full_name AS applicant_name,
            u.id AS applicant_user_id, u.email AS applicant_email,
            lt.name AS leave_type_name,
            mgr.staff_id AS manager_staff_id, mgr.full_name AS manager_name,
            mgr_u.id AS manager_user_id, mgr_u.email AS manager_email,
            COALESCE(rev_s.full_name, rev_u.email) AS reviewer_name
     FROM leave_requests lr
     JOIN staffs s ON s.staff_id = lr.staff_id
     LEFT JOIN users u ON u.id = s.user_id
     JOIN leave_types lt ON lt.id = lr.leave_type_id
     LEFT JOIN staff_assignments sa ON sa.staff_id = s.id AND sa.is_primary = TRUE AND sa.effective_to IS NULL
     LEFT JOIN staffs mgr ON mgr.id = sa.reports_to_staff_id
     LEFT JOIN users mgr_u ON mgr_u.id = mgr.user_id AND mgr_u.is_active = TRUE
     LEFT JOIN users rev_u ON rev_u.id = lr.reviewed_by
     LEFT JOIN staffs rev_s ON rev_s.user_id = rev_u.id
     WHERE lr.id = $1
     LIMIT 1`,
    [leaveRequestId]
  );
  return res.rows[0] || null;
};

const notifyLeaveSubmitted = (leaveRequestId) => {
  void (async () => {
    try {
      const ctx = await loadLeaveEmailContext(leaveRequestId);
      if (!ctx) return;

      const startStr = formatDate(ctx.start_date);
      const endStr = formatDate(ctx.end_date);
      const daysStr = `${Number(ctx.total_days || 0)} working day(s)`;
      const frontendUrl = getFrontendUrl();
      const requestUrl = `${frontendUrl}/admin/leave/requests/${ctx.id}`;

      const approversRes = await query(
        `SELECT DISTINCT u.id, u.email, COALESCE(st.full_name, u.email) AS display_name
         FROM users u
         LEFT JOIN staffs st ON st.user_id = u.id
         JOIN permissions p ON p.resource = 'leave_request' AND p.action = 'approve'
         LEFT JOIN user_roles ur ON ur.user_id = u.id
         LEFT JOIN role_permissions rp ON rp.role_id = ur.role_id AND rp.permission_id = p.id
         LEFT JOIN user_permissions up ON up.user_id = u.id AND up.permission_id = p.id
         WHERE u.is_active = TRUE
           AND (rp.permission_id IS NOT NULL OR up.granted = TRUE)
           AND NOT EXISTS (
             SELECT 1 FROM user_permissions deny_up
             WHERE deny_up.user_id = u.id
               AND deny_up.permission_id = p.id
               AND deny_up.granted = FALSE
           )`
      );

      const reviewerRecipients = new Map();
      if (ctx.manager_email && ctx.manager_user_id !== ctx.applicant_user_id) {
        reviewerRecipients.set(ctx.manager_email, ctx.manager_name || ctx.manager_email);
      }
      for (const row of approversRes.rows) {
        if (row.email && row.id !== ctx.applicant_user_id && !reviewerRecipients.has(row.email)) {
          reviewerRecipients.set(row.email, row.display_name || row.email);
        }
      }

      const messages = [];

      if (ctx.applicant_email) {
        messages.push({
          to: ctx.applicant_email,
          subject: `Leave Request Submitted: ${ctx.leave_type_name}`,
          html: renderEmailTemplate({
            title: 'Leave Request Submitted',
            subtitle: `${ctx.leave_type_name} (${startStr} to ${endStr})`,
            greeting: `Hello ${ctx.applicant_name},`,
            bodyHtml: '<p style="margin:0 0 12px;">Your leave request has been submitted and is pending review.</p>',
            details: [
              { label: 'Leave Type', value: ctx.leave_type_name },
              { label: 'Dates', value: `${startStr} to ${endStr}` },
              { label: 'Duration', value: daysStr },
              ...(ctx.reason ? [{ label: 'Reason', value: ctx.reason }] : []),
            ],
            ctaLabel: 'View Leave Request',
            ctaUrl: requestUrl,
          }),
        });
      }

      for (const [email, name] of reviewerRecipients.entries()) {
        messages.push({
          to: email,
          subject: `Leave Approval Needed: ${ctx.applicant_name} (${ctx.leave_type_name})`,
          html: renderEmailTemplate({
            title: 'New Leave Request Submitted',
            subtitle: `${ctx.applicant_name} — ${ctx.leave_type_name}`,
            greeting: `Hello ${name},`,
            bodyHtml: `<p style="margin:0 0 12px;"><strong>${escapeHtml(ctx.applicant_name)}</strong> (${escapeHtml(ctx.staff_id)}) has submitted a leave request awaiting approval.</p>`,
            details: [
              { label: 'Staff Member', value: `${ctx.applicant_name} (${ctx.staff_id})` },
              { label: 'Leave Type', value: ctx.leave_type_name },
              { label: 'Dates', value: `${startStr} to ${endStr}` },
              { label: 'Duration', value: daysStr },
              ...(ctx.reason ? [{ label: 'Reason', value: ctx.reason }] : []),
            ],
            ctaLabel: 'Review Leave Request',
            ctaUrl: requestUrl,
          }),
        });
      }

      await sendBulkMail(messages);
    } catch (err) {
      console.error('[Leave Service] Failed to send leave submission emails:', err.message);
    }
  })();
};

const notifyLeaveReviewed = (leaveRequestId, action, notes) => {
  void (async () => {
    try {
      const ctx = await loadLeaveEmailContext(leaveRequestId);
      if (!ctx?.applicant_email) return;

      const approved = action === 'approved';
      const startStr = formatDate(ctx.start_date);
      const endStr = formatDate(ctx.end_date);
      const requestUrl = `${getFrontendUrl()}/admin/leave/requests/${ctx.id}`;

      await sendMail({
        to: ctx.applicant_email,
        subject: `Leave Request ${approved ? 'Approved' : 'Rejected'}: ${ctx.leave_type_name}`,
        html: renderEmailTemplate({
          title: `Leave Request ${approved ? 'Approved' : 'Rejected'}`,
          subtitle: `${ctx.leave_type_name} (${startStr} to ${endStr})`,
          greeting: `Hello ${ctx.applicant_name},`,
          bodyHtml: `<p style="margin:0 0 12px;">${escapeHtml(ctx.reviewer_name || 'HR / Manager')} has <strong>${approved ? 'approved' : 'rejected'}</strong> your ${escapeHtml(ctx.leave_type_name)} request.</p>`,
          details: [
            { label: 'Leave Type', value: ctx.leave_type_name },
            { label: 'Dates', value: `${startStr} to ${endStr}` },
            { label: 'Duration', value: `${Number(ctx.total_days || 0)} working day(s)` },
            { label: 'Status', value: approved ? 'Approved' : 'Rejected' },
            ...(notes || ctx.review_notes ? [{ label: 'Review Notes', value: notes || ctx.review_notes }] : []),
          ],
          ctaLabel: 'View Leave Request',
          ctaUrl: requestUrl,
        }),
      });
    } catch (err) {
      console.error('[Leave Service] Failed to send leave review email:', err.message);
    }
  })();
};

// ============================================================================
// TRANSACTION HELPER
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
      console.error('[Leave Service] Rollback failed:', rollbackError);
    }
    throw error;
  }
};

// ============================================================================
// ERROR HELPER
// ============================================================================
const createError = (message, statusCode = 400, extra = {}) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  Object.assign(err, extra);
  return err;
};

// ============================================================================
// DATE UTILITIES
//   - All date math uses date-only strings (YYYY-MM-DD) to avoid TZ drift.
// ============================================================================
const formatDate = (d) => {
  if (typeof d === 'string') return d.split('T')[0];
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const toDate = (d) => {
  if (d instanceof Date) return new Date(`${formatDate(d)}T00:00:00`);
  return new Date(`${formatDate(d)}T00:00:00`);
};

const isWeekend = (date) => {
  const day = date.getDay();
  return day === 0 || day === 6;
};

const daysBetween = (from, to) => {
  const a = new Date(`${formatDate(from)}T00:00:00Z`);
  const b = new Date(`${formatDate(to)}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
};

const monthsBetween = (from, to) => {
  const a = toDate(from);
  const b = toDate(to);
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
};

// ============================================================================
// WORKING DAY CALCULATION  (weekends + public holidays excluded)
// ============================================================================
const fetchHolidaysInRange = async (start, end, countryCode = 'GH', client = null) => {
  const q = client ? (s, p) => client.query(s, p) : query;
  const res = await q(
    `SELECT holiday_date FROM public_holidays
     WHERE country_code = $1 AND holiday_date BETWEEN $2 AND $3`,
    [countryCode, formatDate(start), formatDate(end)]
  );
  return res.rows.map((r) => formatDate(r.holiday_date));
};

const calculateWorkingDays = (startDate, endDate, holidays = []) => {
  const holidaySet = new Set(holidays.map((h) => formatDate(h)));
  const start = toDate(startDate);
  const end = toDate(endDate);
  let count = 0;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = formatDate(d);
    if (!isWeekend(d) && !holidaySet.has(iso)) count++;
  }
  return count;
};

const computeWorkingDaysForRequest = async (startDate, endDate, client = null) => {
  const holidays = await fetchHolidaysInRange(startDate, endDate, 'GH', client);
  return calculateWorkingDays(startDate, endDate, holidays);
};

// ============================================================================
// PERIOD RESOLUTION
//   Derives the (period_start, period_end) that a balance row is bound to,
//   based on the leave type's reset_frequency.
// ============================================================================
const getPeriodBounds = (referenceDate, resetFrequency) => {
  const d = toDate(referenceDate);
  const year = d.getFullYear();
  const month = d.getMonth(); // 0-11

  if (resetFrequency === 'yearly') {
    return { start: `${year}-01-01`, end: `${year}-12-31` };
  }

  if (resetFrequency === 'monthly') {
    const lastDay = new Date(year, month + 1, 0).getDate();
    const m = String(month + 1).padStart(2, '0');
    return { start: `${year}-${m}-01`, end: `${year}-${m}-${String(lastDay).padStart(2, '0')}` };
  }

  if (resetFrequency === 'quarterly') {
    const quarter = Math.floor(month / 3);
    const startMonth = quarter * 3;
    const endMonth = startMonth + 2;
    const lastDay = new Date(year, endMonth + 1, 0).getDate();
    return {
      start: `${year}-${String(startMonth + 1).padStart(2, '0')}-01`,
      end: `${year}-${String(endMonth + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
    };
  }

  // 'never' — single long-lived period (sentinel bounds)
  return { start: '1970-01-01', end: '9999-12-31' };
};

// ============================================================================
// BALANCE HELPERS
// ============================================================================
const isUnlimitedType = (leaveType) =>
  leaveType.accrual_method === 'unlimited' || leaveType.entitlement_days === null;

const normalizeGender = (value) =>
  typeof value === 'string' && value.trim() ? value.trim().toLowerCase() : null;

const isGenderEligible = (leaveType, staff) => {
  const restriction = normalizeGender(leaveType?.gender_restriction);
  if (!restriction) return true;
  const staffGender = normalizeGender(staff?.gender);
  return staffGender === restriction;
};

const assertGenderEligible = (leaveType, staff) => {
  if (!isGenderEligible(leaveType, staff)) {
    const restriction = normalizeGender(leaveType.gender_restriction);
    throw createError(`This leave type is only available to ${restriction} staff.`);
  }
};

const computeAvailableDays = (balance) =>
  Number(balance.entitlement_days) +
  Number(balance.carried_over_days) +
  Number(balance.adjustment_days) -
  Number(balance.used_days) -
  Number(balance.pending_days);

const getBalanceById = async (id, client = null, forUpdate = false) => {
  const q = client ? (s, p) => client.query(s, p) : query;
  const lockClause = client && forUpdate ? ' FOR UPDATE' : '';
  const res = await q(`SELECT * FROM leave_balances WHERE id = $1${lockClause}`, [id]);
  return res.rows[0];
};

const getOrCreateBalance = async (staffId, leaveType, referenceDate, client) => {
  const { start: periodStart, end: periodEnd } = getPeriodBounds(
    referenceDate,
    leaveType.reset_frequency
  );

  const existing = await client.query(
    `SELECT * FROM leave_balances
     WHERE staff_id = $1 AND leave_type_id = $2 AND period_start = $3
     FOR UPDATE`,
    [staffId, leaveType.id, periodStart]
  );
  if (existing.rows[0]) return existing.rows[0];

  const entitlement = leaveType.entitlement_days ?? 0;

  const inserted = await client.query(
    `INSERT INTO leave_balances
       (staff_id, leave_type_id, period_start, period_end, entitlement_days)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (staff_id, leave_type_id, period_start) DO NOTHING
     RETURNING *`,
    [staffId, leaveType.id, periodStart, periodEnd, entitlement]
  );
  if (inserted.rows[0]) return inserted.rows[0];

  // Rare race: another caller just inserted it → re-read.
  const reread = await client.query(
    `SELECT * FROM leave_balances
     WHERE staff_id = $1 AND leave_type_id = $2 AND period_start = $3
     FOR UPDATE`,
    [staffId, leaveType.id, periodStart]
  );
  return reread.rows[0];
};

const adjustBalanceFields = async (balanceId, deltas, client) => {
  const allowed = ['entitlement_days', 'carried_over_days', 'used_days', 'pending_days', 'adjustment_days'];
  const sets = [];
  const params = [];

  for (const key of allowed) {
    if (deltas[key] !== undefined) {
      params.push(Number(deltas[key]));
      sets.push(`${key} = ${key} + $${params.length}`);
    }
  }
  if (!sets.length) return;

  sets.push('updated_at = NOW()');
  params.push(balanceId);
  await client.query(
    `UPDATE leave_balances SET ${sets.join(', ')} WHERE id = $${params.length}`,
    params
  );
};

// ============================================================================
// STAFF LOOKUP
// ============================================================================
const getStaffForLeave = async (staffId, client = null) => {
  const q = client ? (s, p) => client.query(s, p) : query;
  // SELECT * so we tolerate optional columns (e.g. employment_type) if absent.
  const res = await q(`SELECT * FROM staffs WHERE staff_id = $1`, [staffId]);
  return res.rows[0];
};

// ============================================================================
// LEAVE TYPES
// ============================================================================
const listLeaveTypes = async (filters = {}) => {
  const { search, is_active, page = 1, limit = 20 } = filters;
  const params = [];
  const conditions = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(name ILIKE $${params.length} OR code ILIKE $${params.length})`);
  }
  if (is_active !== undefined) {
    const active =
      is_active === true || is_active === 'true' || is_active === 1 || is_active === '1';
    params.push(active);
    conditions.push(`is_active = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await query(
    `SELECT COUNT(*)::int AS total FROM leave_types ${where}`,
    params
  );
  const total = countRes.rows[0].total;

  params.push(Number(limit), (Number(page) - 1) * Number(limit));
  const res = await query(
    `SELECT * FROM leave_types ${where}
     ORDER BY name ASC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    results: res.rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      total_pages: Math.ceil(total / limit) || 1,
    },
  };
};

const getLeaveTypeById = async (id, client = null) => {
  const q = client ? (s, p) => client.query(s, p) : query;
  const res = await q(`SELECT * FROM leave_types WHERE id = $1`, [id]);
  return res.rows[0];
};

const createLeaveType = async (data) => {
  if (!data.code || !data.name) throw createError('code and name are required');
  const res = await query(
    `INSERT INTO leave_types (
       code, name, is_paid, requires_approval, requires_document,
       max_consecutive_days, min_notice_days, entitlement_days,
       accrual_method, carryover_allowed, max_carryover_days,
       reset_frequency, min_service_months, employment_types, gender_restriction
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
     RETURNING *`,
    [
      String(data.code).toUpperCase(),
      data.name,
      data.is_paid ?? true,
      data.requires_approval ?? true,
      data.requires_document ?? false,
      data.max_consecutive_days ?? null,
      data.min_notice_days ?? 0,
      data.entitlement_days ?? null,
      data.accrual_method ?? 'annual_grant',
      data.carryover_allowed ?? false,
      data.max_carryover_days ?? null,
      data.reset_frequency ?? 'yearly',
      data.min_service_months ?? 0,
      data.employment_types ?? 'full_time',
      data.gender_restriction ?? null,
    ]
  );
  return res.rows[0];
};

const updateLeaveType = async (id, data) => {
  const allowed = [
    'name', 'is_paid', 'requires_approval', 'requires_document',
    'max_consecutive_days', 'min_notice_days', 'entitlement_days',
    'accrual_method', 'carryover_allowed', 'max_carryover_days',
    'reset_frequency', 'min_service_months', 'employment_types',
    'gender_restriction', 'is_active',
  ];
  const sets = [];
  const params = [];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      params.push(data[key]);
      sets.push(`${key} = $${params.length}`);
    }
  }
  if (!sets.length) throw createError('No updatable fields provided');

  sets.push('updated_at = NOW()');
  params.push(id);

  const res = await query(
    `UPDATE leave_types SET ${sets.join(', ')} WHERE id = $${params.length} RETURNING *`,
    params
  );
  if (!res.rows[0]) throw createError('Leave type not found', 404);
  return res.rows[0];
};

// Soft delete: deactivate so historical requests keep working.
const deleteLeaveType = async (id) => {
  const res = await query(
    `UPDATE leave_types SET is_active = FALSE, updated_at = NOW()
     WHERE id = $1 RETURNING *`,
    [id]
  );
  if (!res.rows[0]) throw createError('Leave type not found', 404);
  return res.rows[0];
};

// ============================================================================
// PUBLIC HOLIDAYS
// ============================================================================
const listPublicHolidays = async (filters = {}) => {
  const { year, country_code, page = 1, limit = 50 } = filters;
  const params = [];
  const conditions = [];

  if (country_code) {
    params.push(country_code);
    conditions.push(`country_code = $${params.length}`);
  }
  if (year) {
    params.push(Number(year));
    conditions.push(`EXTRACT(YEAR FROM holiday_date) = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await query(
    `SELECT COUNT(*)::int AS total FROM public_holidays ${where}`,
    params
  );
  const total = countRes.rows[0].total;

  params.push(Number(limit), (Number(page) - 1) * Number(limit));
  const res = await query(
    `SELECT * FROM public_holidays ${where}
     ORDER BY holiday_date ASC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    results: res.rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      total_pages: Math.ceil(total / limit) || 1,
    },
  };
};

const getHolidaysInRange = async (start, end, countryCode = 'GH') =>
  fetchHolidaysInRange(start, end, countryCode);

const createPublicHoliday = async (data) => {
  if (!data.name || !data.holiday_date) {
    throw createError('name and holiday_date are required');
  }
  const res = await query(
    `INSERT INTO public_holidays (name, holiday_date, country_code)
     VALUES ($1, $2, $3) RETURNING *`,
    [data.name, formatDate(data.holiday_date), data.country_code ?? 'GH']
  );
  return res.rows[0];
};

const updatePublicHoliday = async (id, data) => {
  const res = await query(
    `UPDATE public_holidays
     SET name = COALESCE($1, name),
         holiday_date = COALESCE($2, holiday_date),
         country_code = COALESCE($3, country_code)
     WHERE id = $4 RETURNING *`,
    [
      data.name ?? null,
      data.holiday_date ? formatDate(data.holiday_date) : null,
      data.country_code ?? null,
      id,
    ]
  );
  if (!res.rows[0]) throw createError('Holiday not found', 404);
  return res.rows[0];
};

const deletePublicHoliday = async (id) => {
  const res = await query(`DELETE FROM public_holidays WHERE id = $1 RETURNING *`, [id]);
  if (!res.rows[0]) throw createError('Holiday not found', 404);
  return res.rows[0];
};

// ============================================================================
// LEAVE REQUESTS — VALIDATION
// ============================================================================
const validateAgainstLeaveType = async ({
  leaveType, staff, startDate, endDate, totalDays, documentUrl,
}) => {
  // Gender restriction
  assertGenderEligible(leaveType, staff);

  // Employment type eligibility (only if staff actually has the field populated)
  if (
    leaveType.employment_types &&
    staff.employment_type &&
    staff.employment_type !== leaveType.employment_types
  ) {
    throw createError('This leave type is not available for your employment type.');
  }

  // Min service months
  if (leaveType.min_service_months > 0 && staff.employment_date) {
    const months = monthsBetween(staff.employment_date, new Date());
    if (months < leaveType.min_service_months) {
      throw createError(
        `You need at least ${leaveType.min_service_months} months of service to apply for this leave type.`
      );
    }
  }

  // Min notice days (calendar days ahead)
  if (leaveType.min_notice_days > 0) {
    const noticeDays = daysBetween(new Date(), startDate);
    if (noticeDays < leaveType.min_notice_days) {
      throw createError(
        `This leave type requires at least ${leaveType.min_notice_days} day(s) notice.`
      );
    }
  }

  // Max consecutive calendar days (span inclusive)
  if (leaveType.max_consecutive_days) {
    const span = daysBetween(startDate, endDate) + 1;
    if (span > leaveType.max_consecutive_days) {
      throw createError(
        `This leave type allows a maximum of ${leaveType.max_consecutive_days} consecutive day(s).`
      );
    }
  }

  // Required document
  if (leaveType.requires_document && !documentUrl) {
    throw createError('A supporting document is required for this leave type.');
  }
};

// ============================================================================
// LEAVE REQUESTS — LIST / GET
// ============================================================================
const listLeaveRequests = async (filters = {}) => {
  const {
    staffId, status, leaveTypeId, startDate, endDate,
    search, page = 1, limit = 20,
  } = filters;

  const params = [];
  const conditions = [];

  if (staffId) {
    params.push(staffId);
    conditions.push(`lr.staff_id = $${params.length}`);
  }
  if (status) {
    // Allow comma-separated statuses, e.g. "pending,approved"
    const statuses = String(status).split(',').map((s) => s.trim()).filter(Boolean);
    params.push(statuses);
    conditions.push(`lr.status = ANY($${params.length}::text[])`);
  }
  if (leaveTypeId) {
    params.push(leaveTypeId);
    conditions.push(`lr.leave_type_id = $${params.length}`);
  }
  // Overlap semantics: any request that overlaps the supplied range.
  if (startDate) {
    params.push(formatDate(startDate));
    conditions.push(`lr.end_date >= $${params.length}`);
  }
  if (endDate) {
    params.push(formatDate(endDate));
    conditions.push(`lr.start_date <= $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(
      `(s.full_name ILIKE $${params.length} OR lt.name ILIKE $${params.length} OR lr.reason ILIKE $${params.length})`
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await query(
    `SELECT COUNT(*)::int AS total
     FROM leave_requests lr
     JOIN staffs s ON s.staff_id = lr.staff_id
     JOIN leave_types lt ON lt.id = lr.leave_type_id
     ${where}`,
    params
  );
  const total = countRes.rows[0].total;

  params.push(Number(limit), (Number(page) - 1) * Number(limit));
  const res = await query(
    `SELECT lr.*,
            s.full_name AS staff_name,
            u.email AS staff_email,
            lt.code AS leave_type_code,
            lt.name AS leave_type_name,
            lt.is_paid AS leave_type_is_paid
     FROM leave_requests lr
     JOIN staffs s ON s.staff_id = lr.staff_id
     LEFT JOIN users u ON u.id = s.user_id
     JOIN leave_types lt ON lt.id = lr.leave_type_id
     ${where}
     ORDER BY lr.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    results: res.rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      total_pages: Math.ceil(total / limit) || 1,
    },
  };
};

const getLeaveRequestById = async (id) => {
  const res = await query(
    `SELECT lr.*,
            s.full_name AS staff_name,
            u.email AS staff_email,
            s.gender AS staff_gender,
            s.employment_date AS staff_employment_date,
            lt.code AS leave_type_code,
            lt.name AS leave_type_name,
            lt.is_paid AS leave_type_is_paid
     FROM leave_requests lr
     JOIN staffs s ON s.staff_id = lr.staff_id
     LEFT JOIN users u ON u.id = s.user_id
     JOIN leave_types lt ON lt.id = lr.leave_type_id
     WHERE lr.id = $1`,
    [id]
  );
  return res.rows[0];
};

// ============================================================================
// LEAVE REQUESTS — CREATE
//   status 'draft'     → saved freely; no balance touch; no policy validation.
//   status 'pending'   → full policy validation + STRICT balance check;
//                        pending_days incremented immediately.
// ============================================================================
const createLeaveRequest = async (data, requestingUser) => {
  const {
    staff_id, leave_type_id, start_date, end_date,
    reason, document_url, status = 'pending',
  } = data;

  if (!staff_id || !leave_type_id || !start_date || !end_date) {
    throw createError('staff_id, leave_type_id, start_date and end_date are required');
  }
  if (status !== 'draft' && status !== 'pending') {
    throw createError('status must be "draft" or "pending" on creation');
  }
  if (daysBetween(start_date, end_date) < 0) {
    throw createError('end_date must be on or after start_date');
  }

  const created = await withTransaction(async (client) => {
    const staff = await getStaffForLeave(staff_id, client);
    if (!staff) throw createError('Staff not found', 404);
    if (staff.employment_status !== 'active') {
      throw createError('Only active staff can request leave.');
    }

    const leaveType = await getLeaveTypeById(leave_type_id, client);
    if (!leaveType || !leaveType.is_active) {
      throw createError('Leave type not found or inactive', 404);
    }

    // Enforce gender restriction on creation (both draft and pending)
    assertGenderEligible(leaveType, staff);

    const totalDays = await computeWorkingDaysForRequest(start_date, end_date, client);
    if (totalDays <= 0) throw createError('The selected range contains no working days.');

    let balance = null;

    if (status === 'pending') {
      await validateAgainstLeaveType({
        leaveType, staff, startDate: start_date, endDate: end_date, totalDays, documentUrl: document_url,
      });

      if (!isUnlimitedType(leaveType)) {
        balance = await getOrCreateBalance(staff_id, leaveType, start_date, client);
        const available = computeAvailableDays(balance);
        if (totalDays > available) {
          throw createError(
            `Insufficient leave balance. Available: ${available.toFixed(1)} day(s), requested: ${totalDays} day(s).`,
            400,
            { code: 'INSUFFICIENT_BALANCE', available, requested: totalDays }
          );
        }
      }
    }

    const insert = await client.query(
      `INSERT INTO leave_requests
         (staff_id, leave_type_id, balance_id, start_date, end_date, total_days,
          reason, document_url, status, requested_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        staff_id, leave_type_id, balance?.id ?? null, formatDate(start_date), formatDate(end_date),
        totalDays, reason ?? null, document_url ?? null, status, requestingUser.id,
      ]
    );

    const created = insert.rows[0];

    if (status === 'pending' && balance) {
      await adjustBalanceFields(balance.id, { pending_days: totalDays }, client);
    }

    return created;
  });

  if (created.status === 'pending') {
    notifyLeaveSubmitted(created.id);
  }

  return created;
};

// ============================================================================
// LEAVE REQUESTS — UPDATE (drafts only)
// ============================================================================
const updateLeaveRequest = async (id, data, requestingUser) => {
  return withTransaction(async (client) => {
    const existing = await client.query(
      `SELECT * FROM leave_requests WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const req = existing.rows[0];
    if (!req) throw createError('Leave request not found', 404);
    if (req.status !== 'draft') throw createError('Only draft requests can be edited.');
    if (req.requested_by !== requestingUser.id && !requestingUser.can_manage_leave) {
      throw createError('You do not have permission to edit this request.', 403);
    }

    const newStart = data.start_date ? formatDate(data.start_date) : formatDate(req.start_date);
    const newEnd = data.end_date ? formatDate(data.end_date) : formatDate(req.end_date);
    if (daysBetween(newStart, newEnd) < 0) {
      throw createError('end_date must be on or after start_date');
    }

    const leaveType = await getLeaveTypeById(data.leave_type_id ?? req.leave_type_id, client);
    if (!leaveType || !leaveType.is_active) throw createError('Leave type not found or inactive', 404);

    const staff = await getStaffForLeave(req.staff_id, client);
    if (!staff) throw createError('Staff not found', 404);
    assertGenderEligible(leaveType, staff);

    const totalDays = await computeWorkingDaysForRequest(newStart, newEnd, client);
    if (totalDays <= 0) throw createError('The selected range contains no working days.');

    const res = await client.query(
      `UPDATE leave_requests
       SET leave_type_id = $1,
           start_date = $2,
           end_date = $3,
           total_days = $4,
           reason = COALESCE($5, reason),
           document_url = COALESCE($6, document_url),
           updated_at = NOW()
       WHERE id = $7 RETURNING *`,
      [
        leaveType.id, newStart, newEnd, totalDays,
        data.reason ?? null,
        data.document_url ?? null,
        id,
      ]
    );

    return res.rows[0];
  });
};

// ============================================================================
// LEAVE REQUESTS — SUBMIT (draft → pending)
//   Re-validates everything, re-runs working-day math, enforces strict balance,
//   and holds pending_days on the balance row.
// ============================================================================
const submitLeaveRequest = async (id, requestingUser) => {
  const submitted = await withTransaction(async (client) => {
    const existing = await client.query(
      `SELECT * FROM leave_requests WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const req = existing.rows[0];
    if (!req) throw createError('Leave request not found', 404);
    if (req.status !== 'draft') throw createError('Only draft requests can be submitted.');
    if (req.requested_by !== requestingUser.id && !requestingUser.can_manage_leave) {
      throw createError('You do not have permission to submit this request.', 403);
    }

    const staff = await getStaffForLeave(req.staff_id, client);
    if (!staff) throw createError('Staff not found', 404);
    if (staff.employment_status !== 'active') {
      throw createError('Only active staff can submit leave requests.');
    }

    const leaveType = await getLeaveTypeById(req.leave_type_id, client);
    if (!leaveType || !leaveType.is_active) {
      throw createError('Leave type is no longer available.', 404);
    }

    const startStr = formatDate(req.start_date);
    const endStr = formatDate(req.end_date);
    const totalDays = await computeWorkingDaysForRequest(startStr, endStr, client);
    if (totalDays <= 0) throw createError('The selected range contains no working days.');

    await validateAgainstLeaveType({
      leaveType, staff, startDate: startStr, endDate: endStr,
      totalDays, documentUrl: req.document_url,
    });

    let balanceId = req.balance_id;

    if (!isUnlimitedType(leaveType)) {
      const balance = await getOrCreateBalance(req.staff_id, leaveType, startStr, client);
      const available = computeAvailableDays(balance);
      if (totalDays > available) {
        throw createError(
          `Insufficient leave balance. Available: ${available.toFixed(1)} day(s), requested: ${totalDays} day(s).`,
          400,
          { code: 'INSUFFICIENT_BALANCE', available, requested: totalDays }
        );
      }
      balanceId = balance.id;
      await adjustBalanceFields(balance.id, { pending_days: totalDays }, client);
    }

    const res = await client.query(
      `UPDATE leave_requests
       SET status = 'pending', total_days = $1, balance_id = $2, updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [totalDays, balanceId, id]
    );

    return res.rows[0];
  });

  notifyLeaveSubmitted(submitted.id);
  return submitted;
};

// ============================================================================
// LEAVE REQUESTS — CANCEL (pending or approved-but-future)
//   - pending:   pending_days -= total_days
//   - approved:  used_days    -= total_days (only if start_date > today)
//   Once the leave has started, use terminateLeaveEarly instead.
// ============================================================================
const cancelLeaveRequest = async (id, requestingUser, notes = null) => {
  return withTransaction(async (client) => {
    const existing = await client.query(
      `SELECT * FROM leave_requests WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const req = existing.rows[0];
    if (!req) throw createError('Leave request not found', 404);

    const ownsIt =
      req.requested_by === requestingUser.id || req.staff_id === requestingUser.staff_id;
    if (!ownsIt && !requestingUser.can_manage_leave) {
      throw createError('You do not have permission to cancel this request.', 403);
    }

    if (!['pending', 'approved'].includes(req.status)) {
      throw createError(`Cannot cancel a request with status "${req.status}".`);
    }

    const today = formatDate(new Date());
    const startStr = formatDate(req.start_date);
    if (req.status === 'approved' && startStr <= today) {
      throw createError(
        'This leave has already started. Use early termination instead.'
      );
    }

    const days = Number(req.total_days);

    if (req.balance_id) {
      if (req.status === 'pending') {
        await adjustBalanceFields(req.balance_id, { pending_days: -days }, client);
      } else {
        await adjustBalanceFields(req.balance_id, { used_days: -days }, client);
      }
    }

    const res = await client.query(
      `UPDATE leave_requests
       SET status = 'cancelled',
           review_notes = COALESCE($1, review_notes),
           updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [notes, id]
    );

    return res.rows[0];
  });
};

// ============================================================================
// LEAVE REQUESTS — TERMINATE EARLY (approved leave, mid-flight)
//   Staff returns to work earlier than planned. We:
//     • recompute actual working days up to `actualEndDate`
//     • release the unused days back to the balance (used_days -= unused)
//     • update the request's end_date & total_days in place
//     • append an audit trail to review_notes (only free-text field available)
// ============================================================================
const terminateLeaveEarly = async (id, actualEndDate, requestingUser, notes = null) => {
  return withTransaction(async (client) => {
    const existing = await client.query(
      `SELECT * FROM leave_requests WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const req = existing.rows[0];
    if (!req) throw createError('Leave request not found', 404);

    const ownsIt =
      req.requested_by === requestingUser.id || req.staff_id === requestingUser.staff_id;
    if (!ownsIt && !requestingUser.can_manage_leave) {
      throw createError('You do not have permission to terminate this leave.', 403);
    }

    if (req.status !== 'approved') {
      throw createError('Only approved leaves can be terminated early.');
    }

    const originalStart = formatDate(req.start_date);
    const originalEnd = formatDate(req.end_date);
    const today = formatDate(new Date());

    if (originalStart > today) {
      throw createError('This leave has not started yet. Use cancel instead.');
    }

    const newEnd = formatDate(actualEndDate);
    if (daysBetween(originalStart, newEnd) < 0) {
      throw createError('actual end date must be on or after start date.');
    }
    if (newEnd >= originalEnd) {
      throw createError('actual end date must be before the original end date.');
    }

    const actualDays = await computeWorkingDaysForRequest(originalStart, newEnd, client);
    if (actualDays <= 0) {
      throw createError('The new range contains no working days.');
    }

    const originalDays = Number(req.total_days);
    const returnedDays = +(originalDays - actualDays).toFixed(2);

    if (returnedDays > 0 && req.balance_id) {
      await adjustBalanceFields(req.balance_id, { used_days: -returnedDays }, client);
    }

    const addendum = `[EARLY TERMINATION on ${today}] original end: ${originalEnd}, actual end: ${newEnd}, returned ${returnedDays.toFixed(1)} day(s).${notes ? ` Notes: ${notes}` : ''}`;

    const res = await client.query(
      `UPDATE leave_requests
       SET end_date = $1,
           total_days = $2,
           review_notes = CASE
             WHEN review_notes IS NULL OR review_notes = '' THEN $3
             ELSE review_notes || E'\n\n' || $3
           END,
           updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [newEnd, actualDays, addendum, id]
    );

    return { request: res.rows[0], returned_days: returnedDays };
  });
};

// ============================================================================
// LEAVE REQUESTS — REVIEW (approve / reject)
//   Approve: strict re-check that projected used_days ≤ cap; move
//            pending_days → used_days atomically.
//   Reject:  release pending_days; review_notes required.
// ============================================================================
const reviewLeaveRequest = async (id, action, notes, reviewer) => {
  if (!['approved', 'rejected'].includes(action)) {
    throw createError('action must be "approved" or "rejected"');
  }
  if (action === 'rejected' && (!notes || !notes.trim())) {
    throw createError('review notes are required when rejecting a request.');
  }

  const updated = await withTransaction(async (client) => {
    const existing = await client.query(
      `SELECT * FROM leave_requests WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const req = existing.rows[0];
    if (!req) throw createError('Leave request not found', 404);
    if (req.status !== 'pending') {
      throw createError(`Cannot review a request with status "${req.status}".`);
    }

    const days = Number(req.total_days);

    if (action === 'approved' && req.balance_id) {
      const balance = await getBalanceById(req.balance_id, client, true);
      if (!balance) throw createError('Leave balance not found', 404);
      const cap =
        Number(balance.entitlement_days) +
        Number(balance.carried_over_days) +
        Number(balance.adjustment_days);
      const projectedUsed = Number(balance.used_days) + days;
      if (projectedUsed > cap) {
        throw createError(
          'Cannot approve: the staff balance is insufficient (approval would exceed entitlement).',
          400,
          { code: 'INSUFFICIENT_BALANCE_ON_APPROVAL' }
        );
      }
      await adjustBalanceFields(
        req.balance_id,
        { pending_days: -days, used_days: days },
        client
      );
    } else if (action === 'rejected' && req.balance_id) {
      await adjustBalanceFields(req.balance_id, { pending_days: -days }, client);
    }

    const res = await client.query(
      `UPDATE leave_requests
       SET status = $1,
           reviewed_by = $2,
           reviewed_at = NOW(),
           review_notes = COALESCE($3, review_notes),
           updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [action, reviewer.id, notes ?? null, id]
    );

    return res.rows[0];
  });

  notifyLeaveReviewed(updated.id, action, notes);
  return updated;
};

// ============================================================================
// LEAVE BALANCES — READ / PREVIEW / ADJUST
// ============================================================================
const listStaffBalances = async (staffId) => {
  const res = await query(
    `SELECT lb.*, lt.code AS leave_type_code, lt.name AS leave_type_name,
            lt.accrual_method, lt.entitlement_days AS leave_type_entitlement,
            lt.gender_restriction
     FROM leave_balances lb
     JOIN leave_types lt ON lt.id = lb.leave_type_id
     JOIN staffs s ON s.staff_id = lb.staff_id
     WHERE lb.staff_id = $1
       AND (
         lt.gender_restriction IS NULL
         OR LOWER(COALESCE(s.gender, '')) = LOWER(lt.gender_restriction)
       )
     ORDER BY lt.name ASC, lb.period_start DESC`,
    [staffId]
  );
  return res.rows.map((b) => ({
    ...b,
    available_days: computeAvailableDays(b),
  }));
};

const listAllBalances = async (filters = {}) => {
  const { staffId, leaveTypeId, periodStart, page = 1, limit = 20 } = filters;
  const params = [];
  const conditions = [];

  if (staffId) {
    params.push(staffId);
    conditions.push(`lb.staff_id = $${params.length}`);
  }
  if (leaveTypeId) {
    params.push(leaveTypeId);
    conditions.push(`lb.leave_type_id = $${params.length}`);
  }
  if (periodStart) {
    params.push(formatDate(periodStart));
    conditions.push(`lb.period_start = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await query(
    `SELECT COUNT(*)::int AS total FROM leave_balances lb ${where}`,
    params
  );
  const total = countRes.rows[0].total;

  params.push(Number(limit), (Number(page) - 1) * Number(limit));
  const res = await query(
    `SELECT lb.*, s.full_name AS staff_name,
            lt.code AS leave_type_code, lt.name AS leave_type_name
     FROM leave_balances lb
     JOIN staffs s ON s.staff_id = lb.staff_id
     JOIN leave_types lt ON lt.id = lb.leave_type_id
     ${where}
     ORDER BY s.full_name ASC, lt.name ASC, lb.period_start DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    results: res.rows.map((b) => ({ ...b, available_days: computeAvailableDays(b) })),
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      total_pages: Math.ceil(total / limit) || 1,
    },
  };
};

/**
 * Preflight for the leave request form:
 *   Given (staff, type, date range), return what the requester would see,
 *   INCLUDING the requested-day count and whether it would pass strict balance.
 */
const getBalancePreview = async (staffId, leaveTypeId, startDate, endDate) => {
  const [leaveType, staff] = await Promise.all([
    getLeaveTypeById(leaveTypeId),
    getStaffForLeave(staffId),
  ]);
  if (!leaveType) throw createError('Leave type not found', 404);

  const genderEligible = isGenderEligible(leaveType, staff);

  const { start: periodStart, end: periodEnd } = getPeriodBounds(
    startDate,
    leaveType.reset_frequency
  );

  const balanceRes = await query(
    `SELECT * FROM leave_balances
     WHERE staff_id = $1 AND leave_type_id = $2 AND period_start = $3`,
    [staffId, leaveTypeId, periodStart]
  );
  const balance = balanceRes.rows[0] || null;

  const totalDays = await computeWorkingDaysForRequest(startDate, endDate);

  const unlimited = isUnlimitedType(leaveType);
  const availableDays = unlimited
    ? null
    : balance
    ? computeAvailableDays(balance)
    : Number(leaveType.entitlement_days ?? 0);

  return {
    leave_type: leaveType,
    period: { start: periodStart, end: periodEnd },
    balance: balance
      ? { ...balance, available_days: computeAvailableDays(balance) }
      : null,
    available_days: availableDays,
    requested_days: totalDays,
    sufficient: unlimited || totalDays <= (availableDays ?? 0),
    unlimited,
    gender_eligible: genderEligible,
    gender_restriction: leaveType.gender_restriction || null,
  };
};

/**
 * Manual adjustment (HR only, per requirement that accruals are manual).
 * Pass DELTAS (not absolute values) for the fields you want to move.
 */
const adjustLeaveBalance = async (
  balanceId,
  { adjustment_days, entitlement_days, carried_over_days, reason },
  _actor
) => {
  return withTransaction(async (client) => {
    const existing = await client.query(
      `SELECT * FROM leave_balances WHERE id = $1 FOR UPDATE`,
      [balanceId]
    );
    if (!existing.rows[0]) throw createError('Balance not found', 404);

    const deltas = {};
    if (adjustment_days !== undefined) deltas.adjustment_days = Number(adjustment_days);
    if (entitlement_days !== undefined) deltas.entitlement_days = Number(entitlement_days);
    if (carried_over_days !== undefined) deltas.carried_over_days = Number(carried_over_days);
    if (!Object.keys(deltas).length) throw createError('No adjustment fields provided');

    await adjustBalanceFields(balanceId, deltas, client);

    const updated = await client.query(
      `SELECT * FROM leave_balances WHERE id = $1`,
      [balanceId]
    );

    // Optional: if `reason` matters for audit, log it somewhere.
    // There's no audit table in the schema, so we currently ignore `reason`.

    return {
      ...updated.rows[0],
      available_days: computeAvailableDays(updated.rows[0]),
    };
  });
};


// ============================================================================
// YEAR ROLLOVER
//   Creates next-period balance rows for every active staff × active leave type
//   and carries over unused days per each leave type's carryover policy.
//
//   Rules:
//     • accrual_method === 'unlimited' → skip (no balance tracking needed)
//     • carryover_allowed === false   → carried_over_days = 0
//     • carryover_allowed === true    → min(unused, max_carryover_days ?? unused)
//     • Skips (staff, type) pairs that ALREADY have a row for the target period,
//       so re-running the operation is safe (idempotent).
//
//   Note: This uses `reset_frequency = 'yearly'` semantics. Monthly/quarterly
//   reset types are handled by the same function by adjusting `to_year` bounds
//   or by future additions — for the annual rollover use-case below, only
//   yearly types produce a new period_start of `${toYear}-01-01`.
// ============================================================================
const isStaffEligibleForRollover = (type, staff, periodEnd) => {
  if (!type || !staff) return false;
  if (!type.is_active || type.accrual_method === 'unlimited' || type.reset_frequency !== 'yearly') {
    return false;
  }
  if (staff.employment_status !== 'active') return false;
  if (!isGenderEligible(type, staff)) return false;

  if (Number(type.min_service_months) > 0 && staff.employment_date) {
    if (monthsBetween(staff.employment_date, periodEnd) < Number(type.min_service_months)) {
      return false;
    }
  }

  return true;
};

const processYearRollover = async ({ fromYear, toYear, actor = null }) => {
  if (!fromYear || !toYear) {
    throw createError('fromYear and toYear are required.', 400);
  }
  if (toYear !== Number(fromYear) + 1) {
    throw createError('toYear must be exactly fromYear + 1.', 400);
  }

  const fromStart = `${fromYear}-01-01`;
  const toStart = `${toYear}-01-01`;
  const toEnd = `${toYear}-12-31`;

  return withTransaction(async (client) => {
    // 1. Load all leave types so we can re-evaluate existing rows even if a type
    //    became inactive or changed eligibility rules, and filter active yearly types.
    const typesRes = await client.query(`SELECT * FROM leave_types`);
    const typeById = new Map(typesRes.rows.map((t) => [t.id, t]));
    const activeTypes = typesRes.rows.filter(
      (t) => t.is_active && t.accrual_method !== 'unlimited' && t.reset_frequency === 'yearly'
    );

    // 2. Load all staff (status, gender, employment_date) so existing rows for
    //    staff whose eligibility changed can also be re-evaluated.
    const staffRes = await client.query(
      `SELECT staff_id, gender, employment_status, employment_date FROM staffs`
    );
    const staffById = new Map(staffRes.rows.map((s) => [s.staff_id, s]));
    const activeStaff = staffRes.rows.filter((s) => s.employment_status === 'active');

    // 3. Lock existing balances for both fromYear and toYear so eligibility can be
    //    re-evaluated cleanly and carryover stays consistent.
    const [prevBalancesRes, targetBalancesRes, lockedBalanceIdsRes] = await Promise.all([
      client.query(
        `SELECT lb.id, lb.staff_id, lb.leave_type_id,
                lb.entitlement_days, lb.carried_over_days,
                lb.used_days, lb.pending_days, lb.adjustment_days
         FROM leave_balances lb
         WHERE lb.period_start = $1
         FOR UPDATE`,
        [fromStart]
      ),
      client.query(
        `SELECT lb.id, lb.staff_id, lb.leave_type_id,
                lb.entitlement_days, lb.carried_over_days,
                lb.used_days, lb.pending_days, lb.adjustment_days
         FROM leave_balances lb
         WHERE lb.period_start = $1
         FOR UPDATE`,
        [toStart]
      ),
      client.query(
        `SELECT DISTINCT balance_id
         FROM leave_requests
         WHERE balance_id IS NOT NULL
           AND status IN ('draft', 'pending', 'approved')`
      ),
    ]);

    const referencedBalanceIds = new Set(lockedBalanceIdsRes.rows.map((r) => r.balance_id));

    const canRemoveBalance = (row) =>
      Number(row.used_days) === 0 &&
      Number(row.pending_days) === 0 &&
      !referencedBalanceIds.has(row.id);

    const ineligibleIdsToDelete = [];

    // Re-evaluate existing target-year rows (remove unused ineligible rows)
    const existingToMap = new Map();
    for (const row of targetBalancesRes.rows) {
      const type = typeById.get(row.leave_type_id);
      const staff = staffById.get(row.staff_id);
      if (!isStaffEligibleForRollover(type, staff, toEnd) && canRemoveBalance(row)) {
        ineligibleIdsToDelete.push(row.id);
      } else {
        existingToMap.set(`${row.staff_id}::${row.leave_type_id}`, row);
      }
    }

    // Re-evaluate source-year gender eligibility (clean unused gender-ineligible rows
    // and build carryover map from valid rows)
    const prevMap = new Map();
    for (const row of prevBalancesRes.rows) {
      const type = typeById.get(row.leave_type_id);
      const staff = staffById.get(row.staff_id);
      if ((!type || !staff || !isGenderEligible(type, staff)) && canRemoveBalance(row)) {
        ineligibleIdsToDelete.push(row.id);
      } else {
        prevMap.set(`${row.staff_id}::${row.leave_type_id}`, row);
      }
    }

    let removed = 0;
    if (ineligibleIdsToDelete.length > 0) {
      const deleteRes = await client.query(
        `DELETE FROM leave_balances WHERE id = ANY($1::uuid[])`,
        [ineligibleIdsToDelete]
      );
      removed = deleteRes.rowCount;
    }

    if (activeTypes.length === 0 || activeStaff.length === 0) {
      return {
        created: 0,
        updated: 0,
        removed,
        skipped: 0,
        staff_count: activeStaff.length,
        leave_types: activeTypes.length,
        from_year: Number(fromYear),
        to_year: Number(toYear),
      };
    }

    // 4. Re-evaluate eligible (staff, type) pairs: insert missing rows and backfill
    //    carryover if a target row was auto-created with 0 carryover before rollover.
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const type of activeTypes) {
      const inserts = [];

      for (const staff of activeStaff) {
        if (!isStaffEligibleForRollover(type, staff, toEnd)) {
          continue;
        }

        const staffId = staff.staff_id;
        const key = `${staffId}::${type.id}`;
        const prev = prevMap.get(key);

        let carried = 0;
        if (prev && type.carryover_allowed) {
          const cap =
            Number(prev.entitlement_days) +
            Number(prev.carried_over_days) +
            Number(prev.adjustment_days);
          const used = Number(prev.used_days);
          const pending = Number(prev.pending_days);
          const unused = Math.max(0, cap - used - pending);
          const maxCarry =
            type.max_carryover_days !== null && type.max_carryover_days !== undefined
              ? Number(type.max_carryover_days)
              : unused;
          carried = +Math.min(unused, maxCarry).toFixed(2);
        }

        const existingTo = existingToMap.get(key);
        if (existingTo) {
          if (Number(existingTo.carried_over_days) === 0 && carried > 0) {
            await client.query(
              `UPDATE leave_balances
               SET carried_over_days = $1, updated_at = NOW()
               WHERE id = $2`,
              [carried, existingTo.id]
            );
            updated++;
          } else {
            skipped++;
          }
          continue;
        }

        inserts.push({
          staff_id: staffId,
          leave_type_id: type.id,
          period_start: toStart,
          period_end: toEnd,
          entitlement_days: Number(type.entitlement_days ?? 0),
          carried_over_days: carried,
        });
      }

      if (inserts.length === 0) continue;

      const values = [];
      const placeholders = [];
      let i = 1;
      for (const ins of inserts) {
        placeholders.push(`($${i++}, $${i++}, $${i++}, $${i++}, $${i++}, $${i++})`);
        values.push(
          ins.staff_id,
          ins.leave_type_id,
          ins.period_start,
          ins.period_end,
          ins.entitlement_days,
          ins.carried_over_days
        );
      }

      const insertRes = await client.query(
        `INSERT INTO leave_balances
           (staff_id, leave_type_id, period_start, period_end,
            entitlement_days, carried_over_days)
         VALUES ${placeholders.join(', ')}
         ON CONFLICT (staff_id, leave_type_id, period_start) DO NOTHING
         RETURNING id`,
        values
      );

      created += insertRes.rowCount;
      skipped += inserts.length - insertRes.rowCount;
    }

    return {
      created,
      updated,
      removed,
      skipped,
      staff_count: activeStaff.length,
      leave_types: activeTypes.length,
      from_year: Number(fromYear),
      to_year: Number(toYear),
    };
  });
};

// ============================================================================
// EXPORTS
// ============================================================================
module.exports = {
  // ── Leave types
  listLeaveTypes,
  getLeaveTypeById,
  createLeaveType,
  updateLeaveType,
  deleteLeaveType,

  // ── Public holidays
  listPublicHolidays,
  getHolidaysInRange,
  createPublicHoliday,
  updatePublicHoliday,
  deletePublicHoliday,

  // ── Balances
  listStaffBalances,
  listAllBalances,
  getBalancePreview,
  adjustLeaveBalance,

  // ── Requests
  listLeaveRequests,
  getLeaveRequestById,
  createLeaveRequest,
  updateLeaveRequest,
  submitLeaveRequest,
  cancelLeaveRequest,
  terminateLeaveEarly,
  reviewLeaveRequest,

  // ── Utilities (also useful from controllers/tests)
  calculateWorkingDays,
  computeWorkingDaysForRequest,
  computeAvailableDays,
  processYearRollover
};