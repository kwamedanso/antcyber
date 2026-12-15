// controllers/publicHoliday/createPublicHoliday.js
const { createPublicHoliday } = require('../../services/leave/leave.service');

/**
 * POST /api/leave/holidays
 * Body: { name, holiday_date (YYYY-MM-DD), country_code? (default 'GH') }
 */
const createPublicHolidayController = async (req, res, next) => {
  try {
    const created = await createPublicHoliday(req.body || {});

    res.status(201).json({
      data: created,
      message: 'Public holiday created successfully.',
    });
  } catch (err) {
    // unique_holiday (holiday_date, country_code) violation
    if (err.code === '23505') {
      const conflict = new Error(
        'A public holiday already exists for that date and country.'
      );
      conflict.statusCode = 409;
      return next(conflict);
    }
    next(err);
  }
};

module.exports = { createPublicHolidayController };