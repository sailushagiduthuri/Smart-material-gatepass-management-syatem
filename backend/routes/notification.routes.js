const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const notificationController = require('../controllers/notification.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', notificationController.listNotifications);
router.get('/:id', notificationController.getNotification);
router.post('/', authorizeRoles('Admin', 'OS Executive', 'Section Head'), notificationController.createNotification);
router.put('/:id/read', notificationController.markNotificationAsRead);
router.delete('/:id', authorizeRoles('Admin'), notificationController.deleteNotification);

module.exports = router;
