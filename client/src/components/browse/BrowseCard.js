import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { styles, btn, colors } from '../../styles';

export default function BrowseCard() {
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState([]);
  const [index, setIndex] = useState(0);
  const [match, setMatch] = useState(null); // { match_id } when matched
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProfiles() {
      try {
        // Get own profile to find gym_id
        const { data: myProfile } = await api.get('/profiles/me');
        if (!myProfile.gym_id) {
          setError('Set a gym on your profile first so we can find matches near you.');
          setLoading(false);
          return;
        }
        const { data } = await api.get(`/profiles/gym/${myProfile.gym_id}`);
        setProfiles(data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Complete your profile first before browsing.');
        } else {
          setError('Failed to load profiles.');
        }
      } finally {
        setLoading(false);
      }
    }
    loadProfiles();
  }, []);

  const swipe = async (direction) => {
    const current = profiles[index];
    setSwiping(true);
    try {
      const { data } = await api.post('/swipes', {
        swiped_id: current.user_id,
        direction,
      });
      if (data.matched) {
        setMatch({ match_id: data.match_id, profile: current });
      } else {
        setIndex((i) => i + 1);
      }
    } catch (err) {
      setError('Failed to register swipe. Try again.');
    } finally {
      setSwiping(false);
    }
  };

  const dismissMatch = () => {
    setMatch(null);
    setIndex((i) => i + 1);
  };

  if (loading) return <div style={styles.centerPage}><p>Finding people at your gym…</p></div>;

  if (error) {
    return (
      <div style={styles.centerPage}>
        <div style={styles.card}>
          <p style={styles.error}>{error}</p>
          <button style={btn.primary} onClick={() => navigate('/profile')}>
            Go to Profile
          </button>
        </div>
      </div>
    );
  }

  const current = profiles[index];

  return (
    <div style={styles.centerPage}>
      {/* Match modal */}
      {match && (
        <div style={overlay}>
          <div style={styles.card}>
            <div style={{ fontSize: 64, textAlign: 'center' }}>🎉</div>
            <h2 style={{ ...styles.heading, color: colors.accent, textAlign: 'center' }}>
              It's a Match!
            </h2>
            <p style={{ textAlign: 'center', color: colors.muted, marginBottom: 24 }}>
              You and <strong>{match.profile.display_name}</strong> liked each other.
            </p>
            <button
              style={btn.primary}
              onClick={() => navigate(`/messages/${match.match_id}`)}
            >
              Send a Message
            </button>
            <button style={{ ...btn.secondary, marginTop: 10 }} onClick={dismissMatch}>
              Keep Browsing
            </button>
          </div>
        </div>
      )}

      {!current ? (
        <div style={styles.card}>
          <p style={{ textAlign: 'center', color: colors.muted, fontSize: 18 }}>
            No more profiles at your gym right now. Check back later!
          </p>
        </div>
      ) : (
        <div style={profileCard}>
          {/* Photo */}
          <div style={photoArea}>
            {current.photo_urls?.[0] ? (
              <img src={current.photo_urls[0]} alt={current.display_name} style={photo} />
            ) : (
              <div style={photoPlaceholder}>
                <span style={{ fontSize: 64 }}>👤</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 26 }}>{current.display_name}</h2>
              {current.age && <span style={{ color: colors.muted, fontSize: 20 }}>{current.age}</span>}
            </div>

            {current.gym_name && (
              <p style={{ margin: '6px 0 0', color: colors.muted, fontSize: 14 }}>
                📍 {current.gym_name}
              </p>
            )}

            {current.workout_types?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '12px 0' }}>
                {current.workout_types.map((t) => (
                  <span key={t} style={chip}>{t}</span>
                ))}
              </div>
            )}

            {current.bio && (
              <p style={{ margin: '10px 0 0', color: '#444', lineHeight: 1.5 }}>{current.bio}</p>
            )}
          </div>

          {/* Swipe buttons */}
          <div style={{ display: 'flex', gap: 16, padding: '0 24px 24px' }}>
            <button
              style={{ ...btn.swipe, background: '#fff', color: '#666', border: '2px solid #ddd' }}
              onClick={() => swipe('pass')}
              disabled={swiping}
            >
              ✕ Pass
            </button>
            <button
              style={{ ...btn.swipe, background: colors.accent, color: '#fff' }}
              onClick={() => swipe('like')}
              disabled={swiping}
            >
              ♥ Like
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const overlay = {
  position: 'fixed', inset: 0,
  background: 'rgba(0,0,0,0.6)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 100,
};
const profileCard = {
  background: '#fff', borderRadius: 16,
  boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
  width: '100%', maxWidth: 400, overflow: 'hidden',
};
const photoArea = { width: '100%', height: 320, background: '#f0f0f0' };
const photo = { width: '100%', height: '100%', objectFit: 'cover' };
const photoPlaceholder = {
  ...photoArea,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
const chip = {
  background: '#f0f0f0', borderRadius: 20,
  padding: '4px 12px', fontSize: 13, color: '#555',
};
