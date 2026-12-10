// middleware/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure directory exists
const uploadDir = path.join(__dirname, '../public/uploads/reports');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Generate unique name: report-1698765432100-originalname.pdf
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `report-${uniqueSuffix}${ext}`);
    },
});

const fileFilter = (req, file, cb) => {
    // Accept images, PDFs, and Word docs
    const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname || '').toLowerCase();

    const isAllowedMime = allowedTypes.includes(file.mimetype);
    const isOctetStreamWithAllowedExt =
        file.mimetype === 'application/octet-stream' && allowedExts.includes(ext);

    if (isAllowedMime || isOctetStreamWithAllowedExt) {
        cb(null, true);
    } else {
        const err = new Error('Invalid file type. Only images (JPG, PNG, WEBP), PDFs, and Word docs are allowed.');
        err.statusCode = 400;
        err.code = 'INVALID_FILE_TYPE';
        cb(err, false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

module.exports = upload;