// controllers/leaveType/updateLeaveType.js
const { updateLeaveType } = require('../../services/leave/leave.service');
const { hasPermission } = require('../../middleware/rbac');

/**
 * PATCH /api/leave/types/:id
 * Accepts partial updates for any of the mutable leave-type fields.
 * Note: `code` is intentionally NOT updatable — it's a stable identifier.
 */
const updateLeaveTypeController = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Block code from being changed even if it sneaks into the body.
    const { code: _ignored, ...safeBody } = req.body || {};
    const keys = Object.keys(safeBody);
    const permissions = req.user?.permissions || {};

    const isToggleOnly = keys.length === 1 && keys[0] === 'is_active';
    const hasUpdate = hasPermission(permissions, 'leave_type', 'update');

    if (isToggleOnly) {
      const activating = Boolean(safeBody.is_active);
      const hasTogglePerm = activating
        ? hasPermission(permissions, 'leave_type', 'activate')
        : hasPermission(permissions, 'leave_type', 'deactivate');
      if (!hasUpdate && !hasTogglePerm) {
        const err = new Error(
          activating
            ? 'You do not have permission to activate leave types.'
            : 'You do not have permission to deactivate leave types.'
        );
        err.statusCode = 403;
        throw err;
      }
    } else if (!hasUpdate) {
      const err = new Error('You do not have permission to update leave types.');
      err.statusCode = 403;
      throw err;
    }

    const updated = await updateLeaveType(id, safeBody);

    res.status(200).json({
      data: updated,
      message: 'Leave type updated successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { updateLeaveTypeController };