// controllers/leaveRequest/submitLeaveRequest.js
const {
  getLeaveRequestById,
  submitLeaveRequest,
} = require('../../services/leave/leave.service');
const { buildRequestingUser, isOwner } = require('./_helpers');

/**
 * PATCH /api/leave/requests/:id/submit
 * Transitions draft → pending. Re-runs all validations + strict balance
 * check, and holds pending_days on the balance row.
 */
const submitLeaveRequestController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const requestingUser = buildRequestingUser(req);

    const existing = await getLeaveRequestById(id);
    if (!existing) {
      const err = new Error('Leave request not found.');
      err.statusCode = 404;
      throw err;
    }

    const isCreator = existing.requested_by === requestingUser.id;
    if (!requestingUser.can_manage_leave && !isOwner(req, existing.staff_id) && !isCreator) {
      const err = new Error('You do not have permission to submit this request.');
      err.statusCode = 403;
      throw err;
    }

    const updated = await submitLeaveRequest(id, requestingUser);

    res.status(200).json({
      data: updated,
      message: 'Leave request submitted for approval.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitLeaveRequestController };