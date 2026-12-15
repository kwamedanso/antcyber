// controllers/leaveRequest/getLeaveRequest.js
const { getLeaveRequestById } = require('../../services/leave/leave.service');
const { buildRequestingUser, isOwner } = require('./_helpers');

/**
 * GET /api/leave/requests/:id
 * Owners can read their own; managers/reviewers can read any.
 */
const getLeaveRequestController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const requestingUser = buildRequestingUser(req);

    const request = await getLeaveRequestById(id);
    if (!request) {
      const err = new Error('Leave request not found.');
      err.statusCode = 404;
      throw err;
    }

    const isCreator = request.requested_by === requestingUser.id;
    if (!requestingUser.can_view_all && !isOwner(req, request.staff_id) && !isCreator) {
      const err = new Error('You do not have permission to view this request.');
      err.statusCode = 403;
      throw err;
    }

    res.status(200).json({ data: request });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLeaveRequestController };