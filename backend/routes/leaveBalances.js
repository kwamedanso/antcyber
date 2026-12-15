// routes/leaveBalance.routes.js
const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { requirePermission, requireAnyPermission } = require('../middleware/rbac');

const { listStaffBalancesController }  = require('../controllers/leave/listStaffBalances');
const { listAllBalancesController }    = require('../controllers/leave/listAllBalances');
const { getBalancePreviewController }  = require('../controllers/leave/getBalancePreview');
const { adjustLeaveBalanceController } = require('../controllers/leave/adjustLeaveBalance');
const { processYearRolloverController } = require('../controllers/leave/processYearRollover');


// Order matters — static paths before parametrized ones.
router.post('/rollover',
    authenticateToken,
    requireAnyPermission([['leave_balance', 'recalculate'], ['leave_balance', 'create']]),
    processYearRolloverController
);
router.get('/preview',
    authenticateToken,
    requireAnyPermission([
        ['leave_balance', 'view'],
        ['leave_balance', 'view_all'],
        ['leave_request', 'create'],
        ['leave_request', 'update'],
    ]),
    getBalancePreviewController
);
router.get('/staff/:staffId',
    authenticateToken,
    requireAnyPermission([['leave_balance', 'view'], ['leave_balance', 'view_all'], ['leave_request', 'view']]),
    listStaffBalancesController
);
router.get('/',
    authenticateToken,
    requirePermission('leave_balance', 'view_all'),
    listAllBalancesController
);
router.patch('/:id/adjust',
    authenticateToken,
    requireAnyPermission([['leave_balance', 'adjust'], ['leave_balance', 'update']]),
    adjustLeaveBalanceController
);

module.exports = router;