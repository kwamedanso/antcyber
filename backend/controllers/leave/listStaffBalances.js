// controllers/leaveBalance/listStaffBalances.js
const { listStaffBalances } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * GET /api/leave/balances/staff/:staffId
 *
 * Returns all balance rows for a staff member (one per leave type × period).
 * Each row is decorated with `available_days`.
 *
 * Access:
 *   - Staff can view their own balances.
 *   - Users with `leave:view_all` can view anyone's.
 */
const listStaffBalancesController = async (req, res, next) => {
  try {
    const { staffId } = req.params;
    const requestingUser = buildRequestingUser(req);

    const isOwn = Boolean(requestingUser.staff_id) && requestingUser.staff_id === staffId;
    if (!isOwn && !requestingUser.can_view_all_balances) {
      const err = new Error('You do not have permission to view this staff member\'s balances.');
      err.statusCode = 403;
      throw err;
    }

    const balances = await listStaffBalances(staffId);

    res.status(200).json({ data: balances });
  } catch (err) {
    next(err);
  }
};

module.exports = { listStaffBalancesController };