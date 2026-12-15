// controllers/leaveType/createLeaveType.js
const { createLeaveType } = require('../../services/leave/leave.service');

/**
 * POST /api/leave/types
 * Body: { code, name, is_paid, requires_approval, requires_document,
 *         max_consecutive_days, min_notice_days, entitlement_days,
 *         accrual_method, carryover_allowed, max_carryover_days,
 *         reset_frequency, min_service_months, employment_types,
 *         gender_restriction }
 */
const createLeaveTypeController = async (req, res, next) => {
  try {
    const created = await createLeaveType(req.body || {});

    res.status(201).json({
      data: created,
      message: 'Leave type created successfully.',
    });
  } catch (err) {
    // Common cases surfaced from the service:
    //   - 'code and name are required' → 400
    //   - unique_violation on `code`     → 409 (mapped below)
    if (err.code === '23505') {
      const conflict = new Error('A leave type with that code already exists.');
      conflict.statusCode = 409;
      return next(conflict);
    }
    next(err);
  }
};

module.exports = { createLeaveTypeController };