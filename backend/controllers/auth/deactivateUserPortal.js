// controllers/auth/deactivateUserPortal.controller.js
const authService = require('../../services/auth/auth.service.js');
const { getActorId, handleServiceError, isValidUuid } = require('./helpers.js');

/**
 * PATCH /users/:userId/deactivate
 *
 * Deactivates a user's portal access and revokes all active refresh tokens.
 *
 * Auth: admin-only (req.user populated by auth middleware)
 *
 * Params:  { userId }  — UUID of the target user
 *
 * Response 200:
 *   {
 *     success: true,
 *     data: { user: { id, staff_id, user_type, is_active: false } }
 *   }
 *
 * Errors:
 *   400 INVALID_REQUEST          — missing/malformed userId
 *   401 UNAUTHENTICATED          — actor not resolved
 *   400 USER_ALREADY_DEACTIVATED — service reported already-inactive
 *   404 USER_NOT_FOUND           — service reported unknown user
 *   500 via next(error)          — anything unexpected
 */
const deactivateUserPortal = async (req, res, next) => {
    try {
        const { userId } = req.body || {};

        // console.log(userId)
        // return;

        // if (!isValidUuid(userId)) {
        //     return res.status(400).json({
        //         success: false,
        //         code: 'INVALID_REQUEST',
        //         message: 'A valid user ID is required.'
        //     });
        // }

        const updatedBy = getActorId(req);
        if (!updatedBy) {
            return res.status(401).json({
                success: false,
                code: 'UNAUTHENTICATED',
                message: 'Authentication required.'
            });
        }

        const result = await authService.deactivateUserPortal(userId, updatedBy);

        return res.status(200).json({
            success: true,
            data: {
                user: result.user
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

         if (error.code === 'USER_ALREADY_DEACTIVATED') {
            return res.status(400).json({
                success: false,
                code: 'USER_ALREADY_DEACTIVATED',
                message: error.message
            });
        }
        return next(error);
    }
};

module.exports = { deactivateUserPortal };