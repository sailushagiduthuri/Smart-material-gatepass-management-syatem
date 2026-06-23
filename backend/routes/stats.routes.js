const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const statsController = require('../controllers/stats.controller');

const router = express.Router();

router.use(authenticateToken);
router.get('/summary', statsController.getSummary);

module.exports = router;
