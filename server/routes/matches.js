const express = require('express');
const pool = require('../db/db');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.use(auth);

// GET /api/matches — all matches for the logged-in user with other user's profile info
router.get('/', async (req, res) => {
  const { user_id } = req.user;

  try {
    const result = await pool.query(
      `SELECT
         m.id           AS match_id,
         m.created_at   AS matched_at,
         -- the other user's user id
         CASE WHEN m.user_id_1 = $1 THEN m.user_id_2 ELSE m.user_id_1 END AS other_user_id,
         -- other user's profile
         p.id           AS profile_id,
         p.display_name,
         p.photo_urls,
         p.workout_types,
         g.name         AS gym_name,
         -- most recent message preview
         last_msg.content      AS last_message,
         last_msg.created_at   AS last_message_at
       FROM matches m
       JOIN profiles p
         ON p.user_id = CASE WHEN m.user_id_1 = $1 THEN m.user_id_2 ELSE m.user_id_1 END
       LEFT JOIN gyms g ON g.id = p.gym_id
       LEFT JOIN LATERAL (
         SELECT content, created_at
         FROM messages
         WHERE match_id = m.id
         ORDER BY created_at DESC
         LIMIT 1
       ) last_msg ON true
       WHERE m.user_id_1 = $1 OR m.user_id_2 = $1
       ORDER BY COALESCE(last_msg.created_at, m.created_at) DESC`,
      [user_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Get matches error:', err);
    res.status(500).json({ error: 'Server error fetching matches.' });
  }
});

module.exports = router;
