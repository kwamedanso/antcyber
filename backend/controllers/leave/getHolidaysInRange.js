// controllers/publicHoliday/getHolidaysInRange.js
const { getHolidaysInRange } = require('../../services/leave/leave.service');

/**
 * GET /api/leave/holidays/range
 * Query: start (YYYY-MM-DD, required), end (YYYY-MM-DD, required), country_code (default 'GH')
 *
 * Returns the raw list of holidays within the range. Frontend uses this
 * to render the holiday markers on the leave-request date picker / calendar.
 */
const getHolidaysInRangeController = async (req, res, next) => {
  try {
    const { start, end, country_code } = req.query;

    if (!start || !end) {
      const err = new Error('start and end query parameters are required (YYYY-MM-DD).');
      err.statusCode = 400;
      throw err;
    }

    const isoDate = /^\d{4}-\d{2}-\d{2}$/;
    if (!isoDate.test(start) || !isoDate.test(end)) {
      const err = new Error('start and end must be in YYYY-MM-DD format.');
      err.statusCode = 400;
      throw err;
    }
    if (start > end) {
      const err = new Error('start must be on or before end.');
      err.statusCode = 400;
      throw err;
    }

    const holidays = await getHolidaysInRange(start, end, country_code || 'GH');

    res.status(200).json({ data: holidays });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHolidaysInRangeController };