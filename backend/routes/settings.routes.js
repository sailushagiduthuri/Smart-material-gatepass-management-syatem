const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const settingsController = require('../controllers/settings.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', settingsController.getSettings);
router.put('/', settingsController.saveSettings);
router.get('/notifications', settingsController.getNotificationPreferences);
router.put('/notifications', settingsController.updateNotificationPreferences);
router.get('/dashboard', settingsController.getDashboardPreferences);
router.put('/dashboard', settingsController.updateDashboardPreferences);

module.exports = router;
