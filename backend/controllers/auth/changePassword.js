// controllers/auth/changePassword.js
const authService = require('../../services/auth/auth.service.js');
const { handleServiceError } = require('./helpers');

const REFRESH_TOKEN_COOKIE = 'refresh_token';

/**
 * POST /api/auth/change-password
 *
 * Self-service authenticated password change.
 * Keeps the current session's refresh token active while revoking other sessions.
 */
const changePasswordController = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                code: 'UNAUTHENTICATED',
                message: 'Authentication required.',
            });
        }

        const { currentPassword, newPassword } = req.body || {};
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                code: 'MISSING_FIELDS',
                message: 'Current password and new password are required.',
            });
        }

        const currentRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] || null;

        await authService.changePassword(
            userId,
            currentPassword,
            newPassword,
            currentRefreshToken
        );

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully.',
        });
    } catch (error) {
        if (handleServiceError(error, res)) return;
        return next(error);
    }
};

module.exports = { changePasswordController };
