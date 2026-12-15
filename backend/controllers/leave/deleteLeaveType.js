// controllers/leaveType/deleteLeaveType.js
const { deleteLeaveType } = require('../../services/leave/leave.service');

/**
 * DELETE /api/leave/types/:id
 * Soft delete — sets `is_active = FALSE` so historical leave requests
 * (which reference this type) remain readable.
 */
const deleteLeaveTypeController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deactivated = await deleteLeaveType(id);

    res.status(200).json({
      data: deactivated,
      message: 'Leave type deactivated successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { deleteLeaveTypeController };