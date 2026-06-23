const express = require('express');
const pool = require('../config/database');

const router = express.Router();

// GET /api/v1/db-test
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS status');
    if (rows && rows.length) {
      return res.json({ success: true, message: 'Database Connected' });
    }
    return res.status(500).json({ success: false, message: 'Unexpected response from DB' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
