const express = require('express');
const pool = require('../db/db');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.use(auth);

// POST /api/swipes
router.post('/', async (req, res) => {
  const { user_id } = req.user;
  const { swiped_id, direction } = req.body;

  if (!swiped_id || !direction) {
    return res.status(400).json({ error: 'swiped_id and direction are required.' });
  }
  if (!['like', 'pass'].includes(direction)) {
    return res.status(400).json({ error: 'direction must be "like" or "pass".' });
  }
  if (swiped_id === user_id) {
    return res.status(400).json({ error: 'You cannot swipe on yourself.' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Record the swipe (UNIQUE constraint handles duplicate swipes)
    await client.query(
      `INSERT INTO swipes (swiper_id, swiped_id, direction)
       VALUES ($1, $2, $3)
       ON CONFLICT (swiper_id, swiped_id) DO UPDATE SET direction = EXCLUDED.direction`,
      [user_id, swiped_id, direction]
    );

    // Only check for a match on a 'like'
    if (direction !== 'like') {
      await client.query('COMMIT');
      return res.json({ matched: false });
    }

    // Check if the other user has already liked us back
    const mutual = await client.query(
      `SELECT id FROM swipes
       WHERE swiper_id = $1 AND swiped_id = $2 AND direction = 'like'`,
      [swiped_id, user_id]
    );

    if (mutual.rows.length === 0) {
      await client.query('COMMIT');
      return res.json({ matched: false });
    }

    // Mutual like — create a match (enforce user_id_1 < user_id_2 to match schema constraint)
    const [uid1, uid2] = user_id < swiped_id ? [user_id, swiped_id] : [swiped_id, user_id];

    const match = await client.query(
      `INSERT INTO matches (user_id_1, user_id_2)
       VALUES ($1, $2)
       ON CONFLICT (user_id_1, user_id_2) DO NOTHING
       RETURNING id`,
      [uid1, uid2]
    );

    await client.query('COMMIT');

    const match_id = match.rows[0]?.id ?? null;
    res.status(201).json({ matched: true, match_id });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Swipe error:', err);
    res.status(500).json({ error: 'Server error processing swipe.' });
  } finally {
    client.release();
  }
});

module.exports = router;
