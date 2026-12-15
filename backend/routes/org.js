// routes/org.js
const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { requireAnyPermission } = require('../middleware/rbac');
const {
    listOrgUnitsController,
    getOrgUnitController,
    createOrgUnitController,
    updateOrgUnitController,
    deleteOrgUnitController,
} = require('../controllers/org/orgController');

const VIEW_PERMS = [
    ['org_units', 'view'],
    ['staff', 'view'],
    ['staff', 'create'],
    ['staff', 'update'],
    ['roles', 'view'],
];

const CREATE_PERMS = [
    ['org_units', 'create'],
    ['staff', 'create'],
    ['roles', 'create'],
];

const UPDATE_PERMS = [
    ['org_units', 'update'],
    ['staff', 'update'],
    ['roles', 'update'],
];

const DELETE_PERMS = [
    ['org_units', 'delete'],
    ['staff', 'delete'],
    ['roles', 'delete'],
];

router.get('/', authenticateToken, requireAnyPermission(VIEW_PERMS), listOrgUnitsController);
router.get('/:id', authenticateToken, requireAnyPermission(VIEW_PERMS), getOrgUnitController);
router.post('/', authenticateToken, requireAnyPermission(CREATE_PERMS), createOrgUnitController);
router.patch('/:id', authenticateToken, requireAnyPermission(UPDATE_PERMS), updateOrgUnitController);
router.delete('/:id', authenticateToken, requireAnyPermission(DELETE_PERMS), deleteOrgUnitController);

module.exports = router;
