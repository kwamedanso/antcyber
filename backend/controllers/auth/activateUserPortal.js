// controllers/auth/activateUserPortal.controller.js
const authService = require('../../services/auth/auth.service.js');
const { getActorId, handleServiceError, isValidUuid } = require('./helpers.js');

/**
 * PATCH /users/:userId/activate
 *
 * Reactivates a user's portal access and resets failed-login / lock state.
 *
 * Auth: admin-only (req.user populated by auth middleware)
 *
 * Params:  { userId }  — UUID of the target user
 *
 * Response 200:
 *   {
 *     success: true,
 *     data: { user: <profile from getUserProfile(userId)> }
 *   }
 *
 * Errors:
 *   400 INVALID_REQUEST    — missing/malformed userId
 *   401 UNAUTHENTICATED    — actor not resolved
 *   400 USER_ALREADY_ACTIVE — service reported already-active
 *   404 USER_NOT_FOUND      — service reported unknown user
 *   500 via next(error)     — anything unexpected
 */
const activateUserPortal = async (req, res, next) => {
    try {
        const { userId } = req.body || {};

        if (!isValidUuid(userId)) {
            return res.status(400).json({
                success: false,
                code: 'INVALID_REQUEST',
                message: 'A valid user ID is required.'
            });
        }

        const updatedBy = getActorId(req);
        if (!updatedBy) {
            return res.status(401).json({
                success: false,
                code: 'UNAUTHENTICATED',
                message: 'Authentication required.'
            });
        }

        const result = await authService.activateUserPortal(userId, updatedBy);

        return res.status(200).json({
            success: true,
            data: {
                user: result?.user
            }
        });
    } catch (error) {
        // if (handleServiceError(error, res)) return;
         if (error.code === 'USER_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                code: 'USER_NOT_FOUND',
                message: error.message
            });
        }

        if (error.code === 'USER_ALREADY_ACTIVE') {
            return res.status(400).json({
                success: false,
                code: 'USER_ALREADY_ACTIVE',
                message: error.message
            });
        }
        return next(error);
    }
};

module.exports = { activateUserPortal };