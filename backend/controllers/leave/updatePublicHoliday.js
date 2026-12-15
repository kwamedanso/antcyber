// controllers/publicHoliday/updatePublicHoliday.js
const { updatePublicHoliday } = require('../../services/leave/leave.service');

/**
 * PATCH /api/leave/holidays/:id
 * Body: any subset of { name, holiday_date, country_code }
 */
const updatePublicHolidayController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const updated = await updatePublicHoliday(id, req.body || {});

    res.status(200).json({
      data: updated,
      message: 'Public holiday updated successfully.',
    });
  } catch (err) {
    if (err.code === '23505') {
      const conflict = new Error(
        'Another holiday already exists for that date and country.'
      );
      conflict.statusCode = 409;
      return next(conflict);
    }
    next(err);
  }
};

module.exports = { updatePublicHolidayController };