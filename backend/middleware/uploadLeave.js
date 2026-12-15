// middleware/uploadLeave.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../public/uploads/leaves');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `leave-${unique}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isAllowedMime = allowedTypes.includes(file.mimetype);
  const isOctet = file.mimetype === 'application/octet-stream' && allowedExts.includes(ext);

  if (isAllowedMime || isOctet) return cb(null, true);
  const err = new Error('Invalid file type. Only images (JPG, PNG, WEBP) and PDFs are allowed.');
  err.statusCode = 400;
  err.code = 'INVALID_FILE_TYPE';
  cb(err, false);
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});