const { reviewTaskExtension } = require('../../services/task/task.service');

const reviewTaskExtensionController = async (req, res, next) => {
    try {
        const { id, extensionId } = req.params;
        const { action } = req.body || {};
        const task = await reviewTaskExtension(id, extensionId, req.body || {}, req.user.userId);

        return res.status(200).json({
            message: action === 'approved'
                ? 'Extension request approved.'
                : 'Extension request rejected.',
            data: task
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { reviewTaskExtensionController };
