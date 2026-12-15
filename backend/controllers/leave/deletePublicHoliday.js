// controllers/publicHoliday/deletePublicHoliday.js
const { deletePublicHoliday } = require('../../services/leave/leave.service');

/**
 * DELETE /api/leave/holidays/:id
 * Hard delete — the table has no `is_active` column, and holidays are
 * reference data (not transaction data), so removal is safe.
 *
 * Note: already-submitted leave requests computed their working days at
 * submission time, so removing a holiday won't retroactively alter past
 * requests — it only affects future working-day calculations.
 */
const deletePublicHolidayController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deleted = await deletePublicHoliday(id);

    res.status(200).json({
      data: deleted,
      message: 'Public holiday deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { deletePublicHolidayController };