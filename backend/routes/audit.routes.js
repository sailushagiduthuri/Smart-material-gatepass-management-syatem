const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const auditController = require('../controllers/audit.controller');

const router = express.Router();

router.use(authenticateToken);
router.get('/', authorizeRoles('Admin'), auditController.listAuditLogs);

module.exports = router;
