// controllers/staff/ownProfile.js
const {
    getOwnStaffProfile,
    updateOwnStaffProfile,
} = require('../../services/staff/staff.service');

const getOwnProfileController = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                code: 'UNAUTHENTICATED',
                message: 'Authentication required.',
            });
        }

        const profile = await getOwnStaffProfile(userId);
        if (!profile) {
            return res.status(404).json({
                success: false,
                code: 'PROFILE_NOT_FOUND',
                message: 'Staff profile not found for this account.',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile retrieved successfully.',
            data: profile,
        });
    } catch (error) {
        return next(error);
    }
};

const updateOwnProfileController = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                code: 'UNAUTHENTICATED',
                message: 'Authentication required.',
            });
        }

        const updated = await updateOwnStaffProfile(userId, req.body || {});

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            data: updated,
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getOwnProfileController,
    updateOwnProfileController,
};
