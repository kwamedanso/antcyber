const { requestTaskExtension } = require('../../services/task/task.service');

const requestTaskExtensionController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const task = await requestTaskExtension(id, req.body || {}, req.user.userId);

        return res.status(201).json({
            message: 'Extension request submitted successfully.',
            data: task
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { requestTaskExtensionController };
