const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ALLOWED = ['.pdf', '.jpg', '.jpeg', '.png', '.docx', '.xlsx'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

function createUploader(subfolder) {
  const uploadDir = path.join(__dirname, '..', 'uploads', subfolder);
  fs.mkdirSync(uploadDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
      cb(null, name);
    },
  });

  function fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED.includes(ext)) return cb(new Error('File type not allowed'), false);
    cb(null, true);
  }

  return multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE } });
}

module.exports = { createUploader };
