const express = require('express');
const pool = require('../db/db');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.use(auth);

// GET /api/gyms — list all gyms
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM gyms ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('Get gyms error:', err);
    res.status(500).json({ error: 'Server error fetching gyms.' });
  }
});

module.exports = router;
