const { createUploader } = require('../middleware/upload.middleware');

const outwardUploader = createUploader('outward').single('file');
const inwardUploader = createUploader('inward').single('file');

function uploadOutward(req, res, next) {
  outwardUploader(req, res, function (err) {
    if (err) return res.status(400).json({ success: false, message: err.message });
    if (!req.file) return res.status(400).json({ success: false, message: 'File is required' });
    const relPath = `uploads/outward/${req.file.filename}`;
    res.json({ success: true, filePath: relPath });
  });
}

function uploadInward(req, res, next) {
  inwardUploader(req, res, function (err) {
    if (err) return res.status(400).json({ success: false, message: err.message });
    if (!req.file) return res.status(400).json({ success: false, message: 'File is required' });
    const relPath = `uploads/inward/${req.file.filename}`;
    res.json({ success: true, filePath: relPath });
  });
}

const securityUploader = createUploader('security').single('file');

function uploadSecurity(req, res, next) {
  securityUploader(req, res, function (err) {
    if (err) return res.status(400).json({ success: false, message: err.message });
    if (!req.file) return res.status(400).json({ success: false, message: 'File is required' });
    const relPath = `uploads/security/${req.file.filename}`;
    res.json({ success: true, filePath: relPath });
  });
}

module.exports = { uploadOutward, uploadInward, uploadSecurity };
