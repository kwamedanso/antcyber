// routes/leaveRequest.routes.js
const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { requirePermission, requireAnyPermission } = require('../middleware/rbac');
const uploadLeave = require('../middleware/uploadLeave'); // single-file multer for leaves

const { listLeaveRequestsController }   = require('../controllers/leave/listLeaveRequests');
const { getLeaveRequestController }     = require('../controllers/leave/getLeaveRequest');
const { createLeaveRequestController }  = require('../controllers/leave/createLeaveRequest');
const { updateLeaveRequestController }  = require('../controllers/leave/updateLeaveRequest');
const { submitLeaveRequestController }  = require('../controllers/leave/submitLeaveRequest');
const { cancelLeaveRequestController }  = require('../controllers/leave/cancelLeaveRequest');
const { terminateLeaveEarlyController } = require('../controllers/leave/terminateLeaveEarly');
const { reviewLeaveRequestController }  = require('../controllers/leave/reviewLeaveRequest');

// Reads
router.get('/',
    authenticateToken,
    requireAnyPermission([['leave_request', 'view'], ['leave_request', 'view_all']]),
    listLeaveRequestsController
);
router.get('/:id',
    authenticateToken,
    requireAnyPermission([['leave_request', 'view'], ['leave_request', 'view_all']]),
    getLeaveRequestController
);

// Writes
router.post('/',
    authenticateToken,
    requirePermission('leave_request', 'create'),
    uploadLeave.single('document'),
    createLeaveRequestController
);
router.patch('/:id',
    authenticateToken,
    requirePermission('leave_request', 'update'),
    uploadLeave.single('document'),
    updateLeaveRequestController
);
router.patch('/:id/submit',
    authenticateToken,
    requireAnyPermission([['leave_request', 'create'], ['leave_request', 'update']]),
    submitLeaveRequestController
);
router.patch('/:id/cancel',
    authenticateToken,
    requirePermission('leave_request', 'cancel'),
    cancelLeaveRequestController
);
router.patch('/:id/terminate',
    authenticateToken,
    requireAnyPermission([['leave_request', 'cancel'], ['leave_request', 'update'], ['leave_request', 'approve']]),
    terminateLeaveEarlyController
);
router.patch('/:id/review',
    authenticateToken,
    requireAnyPermission([['leave_request', 'approve'], ['leave_request', 'reject']]),
    reviewLeaveRequestController
);

module.exports = router;