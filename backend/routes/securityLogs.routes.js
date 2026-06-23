const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const securityController = require('../controllers/securityLogs.controller');

const router = express.Router();

router.use(authenticateToken);
router.get('/', authorizeRoles('Admin', 'Security Officer'), securityController.listSecurityLogs);

module.exports = router;
