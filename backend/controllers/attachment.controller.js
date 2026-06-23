const path = require('path');
const fs = require('fs');
const attachmentModel = require('../models/attachment.model');
const { createUploader } = require('../middleware/upload.middleware');
const logger = require('../utils/logger');

const attachmentUploader = createUploader('attachments').single('file');

async function listAttachments(req, res, next) {
  try {
    const list = await attachmentModel.getAttachments();
    // Normalise to match: [ { "id": 1, "file_name": "invoice.pdf", "file_path": "/uploads/invoice.pdf" } ]
    const normalised = list.map(item => ({
      id: item.id,
      file_name: item.file_name,
      file_path: item.file_path,
      reference_type: item.reference_type,
      reference_id: item.reference_id,
      uploaded_by: item.uploaded_by,
      uploaded_at: item.uploaded_at
    }));
    res.json(normalised);
  } catch (err) {
    logger.error('listAttachments failed: %o', err);
    next(err);
  }
}

async function getAttachment(req, res, next) {
  try {
    const attachment = await attachmentModel.getAttachmentById(req.params.id);
    if (!attachment) {
      return res.status(404).json({ success: false, message: 'Attachment not found' });
    }
    res.json({
      id: attachment.id,
      file_name: attachment.file_name,
      file_path: attachment.file_path,
      reference_type: attachment.reference_type,
      reference_id: attachment.reference_id,
      uploaded_by: attachment.uploaded_by,
      uploaded_at: attachment.uploaded_at
    });
  } catch (err) {
    logger.error('getAttachment failed: %o', err);
    next(err);
  }
}

function uploadAttachment(req, res, next) {
  attachmentUploader(req, res, async function (err) {
    if (err) {
      logger.error('File upload failed: %o', err);
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File is required' });
    }

    try {
      const { request_id, request_type } = req.body;
      const file_name = req.file.originalname;
      const file_path = `/uploads/attachments/${req.file.filename}`;
      const uploaded_by = req.user ? req.user.id : null;

      const attachmentId = await attachmentModel.createAttachment({
        reference_type: request_type || null,
        reference_id: request_id ? Number(request_id) : null,
        file_name,
        file_path,
        uploaded_by,
      });

      res.status(201).json({
        success: true,
        message: 'Attachment uploaded successfully',
        data: {
          id: attachmentId,
          file_name,
          file_path,
          reference_type: request_type || null,
          reference_id: request_id ? Number(request_id) : null,
        }
      });
    } catch (dbErr) {
      logger.error('createAttachment db save failed: %o', dbErr);
      next(dbErr);
    }
  });
}

async function downloadAttachment(req, res, next) {
  try {
    const attachment = await attachmentModel.getAttachmentById(req.params.id);
    if (!attachment) {
      return res.status(404).json({ success: false, message: 'Attachment not found' });
    }

    // Resolving local physical file path
    // file_path is like '/uploads/attachments/filename'
    const cleanPath = attachment.file_path.replace(/^\/uploads\//, ''); // e.g. 'attachments/filename'
    const physicalPath = path.join(__dirname, '..', 'uploads', cleanPath);

    if (!fs.existsSync(physicalPath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on disk' });
    }

    res.download(physicalPath, attachment.file_name);
  } catch (err) {
    logger.error('downloadAttachment failed: %o', err);
    next(err);
  }
}

async function deleteAttachment(req, res, next) {
  try {
    const attachment = await attachmentModel.getAttachmentById(req.params.id);
    if (!attachment) {
      return res.status(404).json({ success: false, message: 'Attachment not found' });
    }

    // Attempt to delete physical file from disk
    const cleanPath = attachment.file_path.replace(/^\/uploads\//, '');
    const physicalPath = path.join(__dirname, '..', 'uploads', cleanPath);
    if (fs.existsSync(physicalPath)) {
      try {
        fs.unlinkSync(physicalPath);
      } catch (fsErr) {
        logger.error('Unlink attachment file from disk failed: %o', fsErr);
      }
    }

    await attachmentModel.deleteAttachment(req.params.id);
    res.json({ success: true, message: 'Attachment deleted successfully' });
  } catch (err) {
    logger.error('deleteAttachment failed: %o', err);
    next(err);
  }
}

module.exports = {
  listAttachments,
  getAttachment,
  uploadAttachment,
  downloadAttachment,
  deleteAttachment,
};
