// controllers/leaveBalance/processYearRollover.js
const { processYearRollover } = require('../../services/leave/leave.service');
const { buildRequestingUser } = require('./_helpers');

/**
 * POST /api/leave/balances/rollover
 *
 * Body: { from_year: 2026, to_year: 2027 }
 *
 * Creates next-year balance rows for every active staff × active (yearly-reset,
 * non-unlimited) leave type, carrying over unused days per policy. Idempotent —
 * safe to re-run if interrupted.
 *
 * Access: requires `leave:manage` (HR admin).
 */
const processYearRolloverController = async (req, res, next) => {

  try {
    const requestingUser = buildRequestingUser(req);

    const { from_year, to_year } = req.body || {};

    const fromYear = Number(from_year);
    const toYear = Number(to_year);

    if (!Number.isInteger(fromYear) || !Number.isInteger(toYear)) {
      const err = new Error('from_year and to_year are required integers.');
      err.statusCode = 400;
      throw err;
    }
    if (toYear !== fromYear + 1) {
      const err = new Error('to_year must be exactly from_year + 1.');
      err.statusCode = 400;
      throw err;
    }

    const result = await processYearRollover({
      fromYear,
      toYear,
      actor: requestingUser,
    });

    res.status(200).json({
      data: result,
      message:
        result.created === 0 && (result.updated || 0) === 0 && (result.removed || 0) === 0
          ? `No balance changes were needed (${result.skipped} already up to date).`
          : `Rollover processed for ${result.to_year}: ${result.created} created` +
            ((result.updated || 0) > 0 ? `, ${result.updated} updated` : '') +
            ((result.removed || 0) > 0 ? `, ${result.removed} ineligible removed` : '') +
            (result.skipped > 0 ? ` (${result.skipped} unchanged).` : '.'),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { processYearRolloverController };