// controllers/leaveRequest/listLeaveRequests.js
const { listLeaveRequests } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * GET /api/leave/requests
 *
 * Query:
 *   scope=me      → only the caller's own requests (default for staff)
 *   scope=all     → all requests (requires leave:view_all)
 *   status, leave_type_id, start_date, end_date, search, page, limit
 *   staff_id      → ignored unless scope=all / caller has view_all
 */
const listLeaveRequestsController = async (req, res, next) => {
  try {
    const requestingUser = buildRequestingUser(req);
    const {
      status, leave_type_id, start_date, end_date,
      search, page, limit, scope, staff_id,
    } = req.query;

    const wantsAll = scope === 'all';

    if (wantsAll && !requestingUser.can_view_all) {
      const err = new Error('You do not have permission to view all leave requests.');
      err.statusCode = 403;
      throw err;
    }

    // Scope enforcement: staff without view_all only ever see their own rows.
    let scopedStaffId = requestingUser.staff_id;
    if (requestingUser.can_view_all) {
      scopedStaffId = wantsAll ? staff_id || undefined : requestingUser.staff_id;
    }

    // If querying own requests ("me") and user has no linked staff record, return empty list
    // rather than passing `undefined` and exposing all staff requests.
    if (!wantsAll && !scopedStaffId) {
      return res.status(200).json({
        data: {
          results: [],
          pagination: {
            page: Number(page) || 1,
            limit: Number(limit) || 20,
            total: 0,
            total_pages: 1,
          },
        },
      });
    }

    const result = await listLeaveRequests({
      staffId: scopedStaffId,
      status,
      leaveTypeId: leave_type_id,
      startDate: start_date,
      endDate: end_date,
      search,
      page,
      limit,
    });

    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = { listLeaveRequestsController };