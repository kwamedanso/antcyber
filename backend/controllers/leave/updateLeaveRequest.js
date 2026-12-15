// controllers/leaveRequest/updateLeaveRequest.js
const {
  getLeaveRequestById,
  updateLeaveRequest,
} = require('../../services/leave/leave.service');
const { buildRequestingUser, buildDocumentUrl, isOwner } = require('./_helpers');

/**
 * PATCH /api/leave/requests/:id
 * Content-Type: multipart/form-data (optional `document` file)
 *
 * Only drafts are editable. Owner (or manager) only.
 * Service re-validates date ordering + recomputes working days.
 */
const updateLeaveRequestController = async (req, res, next) => {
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
      const err = new Error('You do not have permission to edit this request.');
      err.statusCode = 403;
      throw err;
    }

    const body = req.body || {};
    const patch = {
      leave_type_id: body.leave_type_id,
      start_date: body.start_date,
      end_date: body.end_date,
      reason: body.reason,
      document_url: buildDocumentUrl(req.file) || body.document_url,
    };

    const updated = await updateLeaveRequest(id, patch, requestingUser);

    res.status(200).json({
      data: updated,
      message: 'Leave request updated successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { updateLeaveRequestController };