const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const uploadController = require('../controllers/uploads.controller');

const router = express.Router();

router.post('/outward', authenticateToken, uploadController.uploadOutward);
router.post('/inward', authenticateToken, uploadController.uploadInward);
router.post('/security', authenticateToken, uploadController.uploadSecurity);

module.exports = router;
