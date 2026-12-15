// controllers/leaveRequest/cancelLeaveRequest.js
const { cancelLeaveRequest } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * PATCH /api/leave/requests/:id/cancel
 * Body: { notes? }
 *
 * Allowed:
 *   - staff cancel their own pending request
 *   - staff cancel their own approved request (only BEFORE the start date)
 *   - managers with leave:manage can cancel on behalf of staff (same rules)
 *
 * The service releases pending_days (pending → cancelled) or used_days
 * (approved-before-start → cancelled) atomically.
 */
const cancelLeaveRequestController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { notes } = req.body || {};
    const requestingUser = buildRequestingUser(req);

    const cancelled = await cancelLeaveRequest(id, requestingUser, notes || null);

    res.status(200).json({
      data: cancelled,
      message: 'Leave request cancelled.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { cancelLeaveRequestController };