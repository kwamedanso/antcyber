// routes/leaveType.routes.js
const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { requirePermission, requireAnyPermission } = require('../middleware/rbac');

const { listLeaveTypesController }   = require('../controllers/leave/listLeaveTypes');
const { createLeaveTypeController }  = require('../controllers/leave/createLeaveType');
const { getLeaveTypeController }     = require('../controllers/leave/getLeaveType');
const { updateLeaveTypeController }  = require('../controllers/leave/updateLeaveType');
const { deleteLeaveTypeController }  = require('../controllers/leave/deleteLeaveType');

// Reading is available to any authenticated user (staff need it for the request form)
router.get('/',    authenticateToken, listLeaveTypesController);
router.get('/:id', authenticateToken, getLeaveTypeController);

// Writes are permission-gated
router.post('/',      authenticateToken, requirePermission('leave_type', 'create'), createLeaveTypeController);
router.patch('/:id',  authenticateToken, requireAnyPermission([['leave_type', 'update'], ['leave_type', 'activate'], ['leave_type', 'deactivate']]), updateLeaveTypeController);
router.delete('/:id', authenticateToken, requireAnyPermission([['leave_type', 'delete'], ['leave_type', 'deactivate']]), deleteLeaveTypeController);

module.exports = router;