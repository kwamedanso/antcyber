// controllers/leaveType/getLeaveType.js
const { getLeaveTypeById } = require('../../services/leave/leave.service');

/**
 * GET /api/leave/types/:id
 */
const getLeaveTypeController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const leaveType = await getLeaveTypeById(id);

    if (!leaveType) {
      const err = new Error('Leave type not found.');
      err.statusCode = 404;
      throw err;
    }

    res.status(200).json({ data: leaveType });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLeaveTypeController };