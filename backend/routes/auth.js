const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../middleware/auth');
const { setupSuperAdmin } = require('../controllers/auth/setup');


const {login} = require("../controllers/auth/login")
const {refresh} = require("../controllers/auth/refreshToken")
const { getUserProfile } = require('../controllers/auth/getUserProfile.js');
const { forcedChangePasswordController } = require('../controllers/auth/forcedChangePassword');
const {deactivateUserPortal} = require("../controllers/auth/deactivateUserPortal.js")
const {activateUserPortal} = require("../controllers/auth/activateUserPortal.js")
const { forgotPassword } = require('../controllers/auth/forgot-password');
const { setPassword } = require('../controllers/auth/setPassword');


const {logout} = require("../controllers/auth/logout");
// const { deactivateUserPortal } = require('../services/auth/auth.service.js');
// const register = require("../controllers/auth/register")

// Public routes
router.post('/login', login);
router.post('/force-change-password', forcedChangePasswordController);
router.post('/forgot-password', forgotPassword);
router.post('/set-password', setPassword);
router.post('/reset-password', setPassword);

// router.post('/register', register);

// Protected routes

// router.get('/users', authenticateToken, testUser)

const { changePasswordController } = require('../controllers/auth/changePassword');

router.post('/refresh', refresh);
router.get('/me', authenticateToken, getUserProfile);
router.post('/change-password', authenticateToken, changePasswordController);
router.patch("/deactivate-user-portal", authenticateToken, deactivateUserPortal);
router.patch("/activate-user-portal", authenticateToken, activateUserPortal);


router.post('/logout', logout);

router.post('/super-admin', setupSuperAdmin);


// router.get('/logout', logout);


module.exports = router;