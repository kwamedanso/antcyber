// controllers/leaveBalance/adjustLeaveBalance.js
const { adjustLeaveBalance } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * PATCH /api/leave/balances/:id/adjust
 *
 * Admin-only manual adjustment. Per the requirements, accruals are NOT
 * automated — HR uses this endpoint to grant entitlement, roll over days,
 * or correct balances.
 *
 * Body:
 *   {
 *     adjustment_days?,     // DELTA (e.g. +2.5 or -1) — general correction
 *     entitlement_days?,    // DELTA (e.g. +5 to grant extra days)
 *     carried_over_days?,   // DELTA (e.g. +3 at year-end carryover)
 *     reason                // required — human-readable justification
 *   }
 *
 * All values are DELTAS, not absolutes. This prevents two admins from
 * racing to set the same balance to an absolute value and losing changes.
 *
 * Access: requires `leave:manage` (i.e. HR admin).
 */
const adjustLeaveBalanceController = async (req, res, next) => {
  try {
    const requestingUser = buildRequestingUser(req);
    if (!requestingUser.can_adjust_balance) {
      const err = new Error('You do not have permission to adjust leave balances.');
      err.statusCode = 403;
      throw err;
    }

    const { id } = req.params;
    const body = req.body || {};

    if (!body.reason || !String(body.reason).trim()) {
      const err = new Error('A reason is required when adjusting a balance.');
      err.statusCode = 400;
      throw err;
    }

    // At least one delta must be provided
    const hasDelta =
      body.adjustment_days !== undefined ||
      body.entitlement_days !== undefined ||
      body.carried_over_days !== undefined;

    if (!hasDelta) {
      const err = new Error(
        'Provide at least one of: adjustment_days, entitlement_days, carried_over_days.'
      );
      err.statusCode = 400;
      throw err;
    }

    // Validate that provided deltas are numeric
    for (const field of ['adjustment_days', 'entitlement_days', 'carried_over_days']) {
      if (body[field] !== undefined && Number.isNaN(Number(body[field]))) {
        const err = new Error(`${field} must be a number.`);
        err.statusCode = 400;
        throw err;
      }
    }

    const updated = await adjustLeaveBalance(
      id,
      {
        adjustment_days: body.adjustment_days !== undefined ? Number(body.adjustment_days) : undefined,
        entitlement_days: body.entitlement_days !== undefined ? Number(body.entitlement_days) : undefined,
        carried_over_days: body.carried_over_days !== undefined ? Number(body.carried_over_days) : undefined,
        reason: String(body.reason).trim(),
      },
      requestingUser
    );

    res.status(200).json({
      data: updated,
      message: 'Leave balance adjusted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { adjustLeaveBalanceController };