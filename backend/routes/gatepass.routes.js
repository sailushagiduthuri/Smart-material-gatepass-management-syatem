const express = require('express');
const gatepassController = require('../controllers/gatepass.controller');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/outward/:id/generate', authenticateToken, gatepassController.generateOutwardGatepass);
router.post('/inward/:id/generate', authenticateToken, gatepassController.generateInwardGatepass);
router.get('/', authenticateToken, gatepassController.listGatepasses);
router.get('/:id', authenticateToken, gatepassController.getGatepass);
router.get('/:id/download', authenticateToken, gatepassController.downloadGatepassPdf);
router.post('/:id/verify', authenticateToken, authorizeRoles('Security Officer', 'Section Head'), gatepassController.verifyGatepass);
router.post('/:id/entry', authenticateToken, authorizeRoles('Security Officer', 'Section Head'), gatepassController.markGatepassEntry);
router.post('/:id/exit', authenticateToken, authorizeRoles('Security Officer', 'Section Head'), gatepassController.markGatepassExit);

module.exports = router;
