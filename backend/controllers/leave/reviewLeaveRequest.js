// controllers/leaveRequest/reviewLeaveRequest.js
const { reviewLeaveRequest } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * PATCH /api/leave/requests/:id/review
 * Body: { action: 'approved' | 'rejected', notes? }
 *
 * Requires `leave:review` permission. `notes` is required on rejection.
 * On approve: strict re-check of balance cap; pending_days → used_days.
 * On reject:  pending_days released back to available balance.
 */
const reviewLeaveRequestController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, notes } = req.body || {};
    const requestingUser = buildRequestingUser(req);

    if (!['approved', 'rejected'].includes(action)) {
      const err = new Error('action must be "approved" or "rejected".');
      err.statusCode = 400;
      throw err;
    }

    if (action === 'approved' && !requestingUser.can_approve_leave) {
      const err = new Error('You do not have permission to approve leave requests.');
      err.statusCode = 403;
      throw err;
    }

    if (action === 'rejected' && !requestingUser.can_reject_leave) {
      const err = new Error('You do not have permission to reject leave requests.');
      err.statusCode = 403;
      throw err;
    }

    const updated = await reviewLeaveRequest(
      id,
      action,
      notes || null,
      { id: requestingUser.id }
    );

    res.status(200).json({
      data: updated,
      message: action === 'approved'
        ? 'Leave request approved.'
        : 'Leave request rejected.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { reviewLeaveRequestController };