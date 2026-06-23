const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const approvalController = require('../controllers/approval.controller');

const router = express.Router();

router.use(authenticateToken);
router.get('/pending', approvalController.listPendingApprovals);

module.exports = router;
