// routes/publicHoliday.routes.js
const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');

const { listPublicHolidaysController }   = require('../controllers/leave/listPublicHolidays');
const { getHolidaysInRangeController }   = require('../controllers/leave/getHolidaysInRange');
const { createPublicHolidayController }  = require('../controllers/leave/createPublicHoliday');
const { updatePublicHolidayController }  = require('../controllers/leave/updatePublicHoliday');
const { deletePublicHolidayController }  = require('../controllers/leave/deletePublicHoliday');

// Reads: any authenticated user (staff need holidays to see their leave calendar)
router.get('/',       authenticateToken, listPublicHolidaysController);
router.get('/range',  authenticateToken, getHolidaysInRangeController);

// Writes are permission-gated
router.post('/',      authenticateToken, requirePermission('leave_holiday', 'create'), createPublicHolidayController);
router.patch('/:id',  authenticateToken, requirePermission('leave_holiday', 'update'), updatePublicHolidayController);
router.delete('/:id', authenticateToken, requirePermission('leave_holiday', 'delete'), deletePublicHolidayController);

module.exports = router;