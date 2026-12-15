// routes/contact.js
const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { requireAnyPermission } = require('../middleware/rbac');
const {
    createContactMessageController,
    listContactMessagesController,
    getContactMessageController,
    updateContactMessageController,
    deleteContactMessageController,
} = require('../controllers/contact/contactController');

const publicSubmitLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many messages sent from this IP. Please try again in a few minutes.',
    },
});

const VIEW_PERMS = [
    ['contact_messages', 'view'],
    ['roles', 'view'],
    ['staff', 'view'],
];

const UPDATE_PERMS = [
    ['contact_messages', 'update'],
    ['roles', 'update'],
    ['staff', 'update'],
];

const DELETE_PERMS = [
    ['contact_messages', 'delete'],
    ['roles', 'delete'],
    ['staff', 'delete'],
];

// Public endpoint used by the Contact Us page
router.post('/', publicSubmitLimiter, createContactMessageController);

// Admin inquiry management endpoints
router.get('/', authenticateToken, requireAnyPermission(VIEW_PERMS), listContactMessagesController);
router.get('/:id', authenticateToken, requireAnyPermission(VIEW_PERMS), getContactMessageController);
router.patch('/:id', authenticateToken, requireAnyPermission(UPDATE_PERMS), updateContactMessageController);
router.delete('/:id', authenticateToken, requireAnyPermission(DELETE_PERMS), deleteContactMessageController);

module.exports = router;
