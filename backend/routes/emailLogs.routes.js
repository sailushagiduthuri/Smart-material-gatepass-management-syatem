const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const emailController = require('../controllers/emailLogs.controller');

const router = express.Router();

router.use(authenticateToken);
router.get('/', authorizeRoles('Admin'), emailController.listEmailLogs);

module.exports = router;
