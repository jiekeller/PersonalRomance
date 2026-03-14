import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { styles, colors } from '../../styles';

export default function MatchesList() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/matches')
      .then(({ data }) => setMatches(data))
      .catch(() => setError('Failed to load matches.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.centerPage}><p>Loading matches…</p></div>;

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 16px' }}>
      <h2 style={{ ...styles.heading, marginBottom: 20 }}>Your Matches</h2>

      {error && <p style={styles.error}>{error}</p>}

      {matches.length === 0 && !error && (
        <div style={emptyState}>
          <p style={{ fontSize: 48 }}>💪</p>
          <p style={{ color: colors.muted }}>No matches yet — keep swiping!</p>
        </div>
      )}

      {matches.map((m) => (
        <button
          key={m.match_id}
          style={matchRow}
          onClick={() => navigate(`/messages/${m.match_id}`)}
        >
          {/* Avatar */}
          <div style={avatar}>
            {m.photo_urls?.[0] ? (
              <img src={m.photo_urls[0]} alt={m.display_name} style={avatarImg} />
            ) : (
              <span style={{ fontSize: 28 }}>👤</span>
            )}
          </div>

          {/* Text */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontWeight: 600, fontSize: 16 }}>{m.display_name}</span>
              {m.last_message_at && (
                <span style={{ fontSize: 12, color: colors.muted }}>
                  {formatTime(m.last_message_at)}
                </span>
              )}
            </div>
            <p style={preview}>
              {m.last_message || <span style={{ fontStyle: 'italic' }}>Matched at {m.gym_name || 'your gym'} — say hi!</span>}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}

function formatTime(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now - d) / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return d.toLocaleDateString([], { weekday: 'short' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

const matchRow = {
  display: 'flex', alignItems: 'center', gap: 14,
  width: '100%', padding: '14px 16px',
  background: '#fff', border: 'none', borderBottom: '1px solid #f0f0f0',
  cursor: 'pointer', textAlign: 'left', borderRadius: 12, marginBottom: 4,
  transition: 'background 0.15s',
};
const avatar = {
  width: 56, height: 56, borderRadius: '50%',
  background: '#f0f0f0', flexShrink: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  overflow: 'hidden',
};
const avatarImg = { width: '100%', height: '100%', objectFit: 'cover' };
const preview = {
  margin: '3px 0 0', fontSize: 14, color: '#777',
  overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
};
const emptyState = {
  textAlign: 'center', padding: '60px 20px', color: '#999',
};
