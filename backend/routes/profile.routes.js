const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const profileController = require('../controllers/profile.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);
router.post('/change-password', profileController.changePassword);
router.post('/enable-2fa', profileController.enable2FA);
router.post('/disable-2fa', profileController.disable2FA);

module.exports = router;
