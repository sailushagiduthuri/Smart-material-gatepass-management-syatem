const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const attachmentController = require('../controllers/attachment.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', attachmentController.listAttachments);
router.get('/:id', attachmentController.getAttachment);
router.post('/upload', attachmentController.uploadAttachment);
router.get('/:id/download', attachmentController.downloadAttachment);
router.delete('/:id', authorizeRoles('Admin'), attachmentController.deleteAttachment);

module.exports = router;
