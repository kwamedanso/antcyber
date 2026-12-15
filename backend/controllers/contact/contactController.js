// controllers/contact/contactController.js
const {
    createContactMessage,
    listContactMessages,
    getContactMessageById,
    updateContactMessage,
    deleteContactMessage,
} = require('../../services/contact/contact.service');

const createContactMessageController = async (req, res, next) => {
    try {
        const body = req.body || {};
        const created = await createContactMessage({
            fullName: body.fullName ?? body.full_name,
            email: body.email,
            serviceInterest: body.serviceInterest ?? body.service_interest,
            message: body.message,
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
        });

        return res.status(201).json({
            success: true,
            message: 'Thank you for reaching out. Your message has been received.',
            data: created,
        });
    } catch (error) {
        return next(error);
    }
};

const listContactMessagesController = async (req, res, next) => {
    try {
        const result = await listContactMessages({
            search: req.query.search,
            status: req.query.status,
            serviceInterest: req.query.service_interest || req.query.serviceInterest,
            page: req.query.page,
            limit: req.query.limit,
        });

        return res.status(200).json({
            success: true,
            message: 'Contact messages retrieved successfully.',
            data: result,
        });
    } catch (error) {
        return next(error);
    }
};

const getContactMessageController = async (req, res, next) => {
    try {
        const item = await getContactMessageById(req.params.id);
        return res.status(200).json({
            success: true,
            message: 'Contact message retrieved successfully.',
            data: item,
        });
    } catch (error) {
        return next(error);
    }
};

const updateContactMessageController = async (req, res, next) => {
    try {
        const updated = await updateContactMessage(
            req.params.id,
            req.body || {},
            req.user?.userId || null
        );
        return res.status(200).json({
            success: true,
            message: 'Contact message updated successfully.',
            data: updated,
        });
    } catch (error) {
        return next(error);
    }
};

const deleteContactMessageController = async (req, res, next) => {
    try {
        await deleteContactMessage(req.params.id);
        return res.status(200).json({
            success: true,
            message: 'Contact message deleted successfully.',
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createContactMessageController,
    listContactMessagesController,
    getContactMessageController,
    updateContactMessageController,
    deleteContactMessageController,
};
