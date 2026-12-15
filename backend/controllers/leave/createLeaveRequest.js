// controllers/leaveRequest/createLeaveRequest.js
const { createLeaveRequest } = require('../../services/leave/leave.service');
const { buildRequestingUser, buildDocumentUrl } = require('./_helpers');

/**
 * POST /api/leave/requests
 * Content-Type: multipart/form-data (optional `document` file)
 *
 * Body:
 *   staff_id*, leave_type_id*, start_date*, end_date*,
 *   reason, status ('draft' | 'pending' — default 'pending')
 *
 * Rules:
 *   - A staff member can only create requests for themselves.
 *   - Submitting on behalf of another staff requires `leave:manage`.
 */
const createLeaveRequestController = async (req, res, next) => {
  try {
    const requestingUser = buildRequestingUser(req);
    const body = req.body || {};
    const targetStaffId = body.staff_id || requestingUser.staff_id;

    if (!targetStaffId) {
      const err = new Error('staff_id is required.');
      err.statusCode = 400;
      throw err;
    }

    // Submit-on-behalf guard
    if (targetStaffId !== requestingUser.staff_id && !requestingUser.can_manage_leave) {
      const err = new Error('You can only submit leave requests for yourself.');
      err.statusCode = 403;
      throw err;
    }

    const payload = {
      staff_id: targetStaffId,
      leave_type_id: body.leave_type_id,
      start_date: body.start_date,
      end_date: body.end_date,
      reason: body.reason || null,
      document_url: buildDocumentUrl(req.file) || body.document_url || null,
      status: body.status === 'draft' ? 'draft' : 'pending',
    };

    const created = await createLeaveRequest(payload, requestingUser);

    res.status(201).json({
      data: created,
      message: payload.status === 'draft'
        ? 'Leave request saved as draft.'
        : 'Leave request submitted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createLeaveRequestController };