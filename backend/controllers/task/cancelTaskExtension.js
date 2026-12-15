const { cancelTaskExtension } = require('../../services/task/task.service');

const cancelTaskExtensionController = async (req, res, next) => {
    try {
        const { id, extensionId } = req.params;
        const task = await cancelTaskExtension(id, extensionId, req.user.userId);

        return res.status(200).json({
            message: 'Extension request cancelled.',
            data: task
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { cancelTaskExtensionController };
