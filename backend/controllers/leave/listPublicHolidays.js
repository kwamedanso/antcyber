// controllers/publicHoliday/listPublicHolidays.js
const { listPublicHolidays } = require('../../services/leave/leave.service');

/**
 * GET /api/leave/holidays
 * Query: year, country_code, page, limit
 */
const listPublicHolidaysController = async (req, res, next) => {
  try {
    const { year, country_code, page, limit } = req.query;

    const result = await listPublicHolidays({ year, country_code, page, limit });

    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = { listPublicHolidaysController };