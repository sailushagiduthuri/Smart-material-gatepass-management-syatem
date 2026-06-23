const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const reportsController = require('../controllers/reports.controller');

const router = express.Router();

router.use(authenticateToken);
router.get('/daily', authorizeRoles('Admin', 'OS Executive', 'Section Head'), reportsController.daily);
router.get('/weekly', authorizeRoles('Admin', 'OS Executive', 'Section Head'), reportsController.weekly);
router.get('/monthly', authorizeRoles('Admin', 'OS Executive', 'Section Head'), reportsController.monthly);
router.get('/export/pdf', authorizeRoles('Admin'), reportsController.exportPdf);
router.get('/export/excel', authorizeRoles('Admin'), reportsController.exportExcel);
router.get('/', authorizeRoles('Admin', 'OS Executive', 'Section Head'), reportsController.getSummaryReports);

module.exports = router;
