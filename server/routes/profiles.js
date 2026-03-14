const express = require('express');
const pool = require('../db/db');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// All routes are protected
router.use(auth);

// POST /api/profiles — create profile for the logged-in user
router.post('/', async (req, res) => {
  const { user_id } = req.user;
  const { gym_id, display_name, age, bio, workout_types, photo_urls } = req.body;

  if (!display_name) {
    return res.status(400).json({ error: 'display_name is required.' });
  }

  try {
    const existing = await pool.query('SELECT id FROM profiles WHERE user_id = $1', [user_id]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Profile already exists for this user.' });
    }

    const result = await pool.query(
      `INSERT INTO profiles (user_id, gym_id, display_name, age, bio, workout_types, photo_urls)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [user_id, gym_id || null, display_name, age || null, bio || null, workout_types || [], photo_urls || []]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create profile error:', err);
    res.status(500).json({ error: 'Server error creating profile.' });
  }
});

// GET /api/profiles/me — get the logged-in user's own profile
router.get('/me', async (req, res) => {
  const { user_id } = req.user;

  try {
    const result = await pool.query(
      `SELECT p.*, g.name AS gym_name, g.location AS gym_location
       FROM profiles p
       LEFT JOIN gyms g ON p.gym_id = g.id
       WHERE p.user_id = $1`,
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No profile found.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get own profile error:', err);
    res.status(500).json({ error: 'Server error fetching profile.' });
  }
});

// GET /api/profiles/:id — get a single profile by id
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT p.*, g.name AS gym_name, g.location AS gym_location
       FROM profiles p
       LEFT JOIN gyms g ON p.gym_id = g.id
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Server error fetching profile.' });
  }
});

// PUT /api/profiles/:id — update profile (own profile only)
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { user_id } = req.user;
  const { gym_id, display_name, age, bio, workout_types, photo_urls } = req.body;

  try {
    const existing = await pool.query('SELECT * FROM profiles WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found.' });
    }
    if (existing.rows[0].user_id !== user_id) {
      return res.status(403).json({ error: 'You can only update your own profile.' });
    }

    const current = existing.rows[0];
    const result = await pool.query(
      `UPDATE profiles
       SET gym_id        = $1,
           display_name  = $2,
           age           = $3,
           bio           = $4,
           workout_types = $5,
           photo_urls    = $6
       WHERE id = $7
       RETURNING *`,
      [
        gym_id        ?? current.gym_id,
        display_name  ?? current.display_name,
        age           ?? current.age,
        bio           ?? current.bio,
        workout_types ?? current.workout_types,
        photo_urls    ?? current.photo_urls,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Server error updating profile.' });
  }
});

// GET /api/profiles/gym/:gym_id — all profiles at a gym, excluding current user + already-swiped
router.get('/gym/:gym_id', async (req, res) => {
  const { gym_id } = req.params;
  const { user_id } = req.user;

  try {
    const result = await pool.query(
      `SELECT p.*, g.name AS gym_name, g.location AS gym_location
       FROM profiles p
       LEFT JOIN gyms g ON p.gym_id = g.id
       WHERE p.gym_id = $1
         AND p.user_id != $2
         AND p.user_id NOT IN (
           SELECT swiped_id FROM swipes WHERE swiper_id = $2
         )
       ORDER BY p.created_at DESC`,
      [gym_id, user_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Browse gym profiles error:', err);
    res.status(500).json({ error: 'Server error fetching gym profiles.' });
  }
});

module.exports = router;
