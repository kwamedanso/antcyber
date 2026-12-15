// controllers/leaveType/listLeaveTypes.js
const { listLeaveTypes } = require('../../services/leave/leave.service');

/**
 * GET /api/leave/types
 * Query: search, is_active, page, limit
 */
const listLeaveTypesController = async (req, res, next) => {
  try {
    const { search, is_active, page, limit } = req.query;

    const result = await listLeaveTypes({ search, is_active, page, limit });

    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = { listLeaveTypesController };