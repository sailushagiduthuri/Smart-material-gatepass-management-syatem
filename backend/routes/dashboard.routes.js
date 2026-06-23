const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const dashboardController = require('../controllers/dashboard.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/admin', dashboardController.getAdminDashboard);
router.get('/vendor', dashboardController.getVendorDashboard);
router.get('/security', dashboardController.getSecurityDashboard);
router.get('/os-executive', dashboardController.getOSExecutiveDashboard);
router.get('/section-head', dashboardController.getSectionHeadDashboard);

module.exports = router;
