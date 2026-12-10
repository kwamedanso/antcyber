const { getAttachmentForDownload } = require('../../services/report/report.service');

const downloadAttachmentController = async (req, res, next) => {
    try {
        const { id, attachmentId } = req.params;
        const inline = req.query.inline === '1' || req.query.inline === 'true';

        const { attachment, absolutePath } = await getAttachmentForDownload(id, attachmentId);

        const dispositionType = inline ? 'inline' : 'attachment';
        const safeName = String(attachment.file_name || 'attachment').replace(/["\r\n]/g, '_');

        res.setHeader('Content-Type', attachment.mime_type || 'application/octet-stream');
        res.setHeader('Content-Disposition', `${dispositionType}; filename="${safeName}"`);

        return res.sendFile(absolutePath);
    } catch (error) {
        next(error);
    }
};

module.exports = { downloadAttachmentController };
