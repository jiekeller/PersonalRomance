-- Personal Romance Database Schema

-- Users
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Gyms
CREATE TABLE IF NOT EXISTS gyms (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  location    VARCHAR(255) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  gym_id         INTEGER REFERENCES gyms(id) ON DELETE SET NULL,
  display_name   VARCHAR(100) NOT NULL,
  age            INTEGER CHECK (age >= 18 AND age <= 120),
  bio            TEXT,
  workout_types  TEXT[] DEFAULT '{}',
  photo_urls     TEXT[] DEFAULT '{}',
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Swipes
CREATE TABLE IF NOT EXISTS swipes (
  id          SERIAL PRIMARY KEY,
  swiper_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  swiped_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  direction   VARCHAR(10) NOT NULL CHECK (direction IN ('like', 'pass')),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (swiper_id, swiped_id)
);

-- Matches (created when two users both swipe 'like' on each other)
CREATE TABLE IF NOT EXISTS matches (
  id          SERIAL PRIMARY KEY,
  user_id_1   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_id_2   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id_1, user_id_2),
  CHECK (user_id_1 < user_id_2)  -- enforce consistent ordering to prevent duplicates
);

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id          SERIAL PRIMARY KEY,
  match_id    INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Indexes ────────────────────────────────────────────────────────────────

-- profiles
CREATE INDEX IF NOT EXISTS idx_profiles_user_id  ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_gym_id   ON profiles(gym_id);

-- swipes
CREATE INDEX IF NOT EXISTS idx_swipes_swiper_id  ON swipes(swiper_id);
CREATE INDEX IF NOT EXISTS idx_swipes_swiped_id  ON swipes(swiped_id);

-- matches
CREATE INDEX IF NOT EXISTS idx_matches_user_id_1 ON matches(user_id_1);
CREATE INDEX IF NOT EXISTS idx_matches_user_id_2 ON matches(user_id_2);

-- messages: most queries will be "get all messages for a match, ordered by time"
CREATE INDEX IF NOT EXISTS idx_messages_match_id   ON messages(match_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id  ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
