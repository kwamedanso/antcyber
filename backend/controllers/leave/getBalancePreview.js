// controllers/leaveBalance/getBalancePreview.js
const { getBalancePreview } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * GET /api/leave/balances/preview
 *
 * Preflight for the leave-request form:
 *   ?staff_id=...&leave_type_id=...&start=YYYY-MM-DD&end=YYYY-MM-DD
 *
 * Returns:
 *   {
 *     leave_type,
 *     period: { start, end },
 *     balance: { ...row, available_days } | null,
 *     available_days, requested_days, sufficient, unlimited
 *   }
 *
 * The frontend uses `requested_days` to show the working-day count live
 * (holidays + weekends excluded) and `sufficient` to block submission early.
 *
 * Access:
 *   - Staff can preview their own.
 *   - `leave:view_all` users can preview for anyone.
 */
const getBalancePreviewController = async (req, res, next) => {
  try {
    const requestingUser = buildRequestingUser(req);
    const { staff_id, leave_type_id, start, end } = req.query;

    if (!staff_id || !leave_type_id || !start || !end) {
      const err = new Error(
        'staff_id, leave_type_id, start and end are required.'
      );
      err.statusCode = 400;
      throw err;
    }

    const isoDate = /^\d{4}-\d{2}-\d{2}$/;
    if (!isoDate.test(start) || !isoDate.test(end)) {
      const err = new Error('start and end must be in YYYY-MM-DD format.');
      err.statusCode = 400;
      throw err;
    }
    if (start > end) {
      const err = new Error('start must be on or before end.');
      err.statusCode = 400;
      throw err;
    }

    const isOwn = Boolean(requestingUser.staff_id) && requestingUser.staff_id === staff_id;
    if (!isOwn && !requestingUser.can_view_all_balances) {
      const err = new Error('You do not have permission to preview balances for this staff member.');
      err.statusCode = 403;
      throw err;
    }

    const preview = await getBalancePreview(staff_id, leave_type_id, start, end);

    res.status(200).json({ data: preview });
  } catch (err) {
    next(err);
  }
};

module.exports = { getBalancePreviewController };