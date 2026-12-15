// controllers/leaveBalance/listAllBalances.js
const { listAllBalances } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * GET /api/leave/balances
 *
 * Paginated cross-staff view. Requires `leave:view_all`.
 *
 * Query:
 *   staff_id, leave_type_id, period_start (YYYY-MM-DD), page, limit
 */
const listAllBalancesController = async (req, res, next) => {
  try {

    const { staff_id, leave_type_id, period_start, page, limit } = req.query;

    const result = await listAllBalances({
      staffId: staff_id,
      leaveTypeId: leave_type_id,
      periodStart: period_start,
      page,
      limit,
    });

    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = { listAllBalancesController };