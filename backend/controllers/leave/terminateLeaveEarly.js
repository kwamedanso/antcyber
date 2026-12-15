// controllers/leaveRequest/terminateLeaveEarly.js
const { terminateLeaveEarly } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * PATCH /api/leave/requests/:id/terminate
 * Body: { actual_end_date (YYYY-MM-DD), notes? }
 *
 * Used when a staff member is called back to work during approved leave.
 * The service:
 *   - recomputes actual working days between original start and actual_end_date
 *   - returns the unused days to the balance (used_days -= unused)
 *   - shrinks the request's end_date/total_days in place
 *   - appends an audit note to review_notes
 */
const terminateLeaveEarlyController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { actual_end_date, notes } = req.body || {};

    if (!actual_end_date) {
      const err = new Error('actual_end_date is required (YYYY-MM-DD).');
      err.statusCode = 400;
      throw err;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(actual_end_date)) {
      const err = new Error('actual_end_date must be in YYYY-MM-DD format.');
      err.statusCode = 400;
      throw err;
    }

    const requestingUser = buildRequestingUser(req);

    const { request, returned_days } = await terminateLeaveEarly(
      id,
      actual_end_date,
      requestingUser,
      notes || null
    );

    res.status(200).json({
      data: { request, returned_days },
      message: `Leave terminated early. ${returned_days.toFixed(1)} day(s) returned to balance.`,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { terminateLeaveEarlyController };