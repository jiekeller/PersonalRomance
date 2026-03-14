const express = require('express');
const pool = require('../db/db');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.use(auth);

// Helper — verify the requesting user belongs to the match, returns the match row or null
async function getMatchForUser(match_id, user_id) {
  const result = await pool.query(
    `SELECT * FROM matches WHERE id = $1 AND (user_id_1 = $2 OR user_id_2 = $2)`,
    [match_id, user_id]
  );
  return result.rows[0] ?? null;
}

// GET /api/messages/:match_id — fetch all messages in a match
router.get('/:match_id', async (req, res) => {
  const { match_id } = req.params;
  const { user_id } = req.user;

  try {
    const match = await getMatchForUser(match_id, user_id);
    if (!match) {
      return res.status(403).json({ error: 'Match not found or you are not a participant.' });
    }

    const result = await pool.query(
      `SELECT
         msg.id,
         msg.match_id,
         msg.sender_id,
         msg.content,
         msg.created_at,
         p.display_name AS sender_name
       FROM messages msg
       JOIN profiles p ON p.user_id = msg.sender_id
       WHERE msg.match_id = $1
       ORDER BY msg.created_at ASC`,
      [match_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ error: 'Server error fetching messages.' });
  }
});

// POST /api/messages/:match_id — send a message
router.post('/:match_id', async (req, res) => {
  const { match_id } = req.params;
  const { user_id } = req.user;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Message content cannot be empty.' });
  }

  try {
    const match = await getMatchForUser(match_id, user_id);
    if (!match) {
      return res.status(403).json({ error: 'Match not found or you are not a participant.' });
    }

    const result = await pool.query(
      `INSERT INTO messages (match_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [match_id, user_id, content.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ error: 'Server error sending message.' });
  }
});

module.exports = router;
