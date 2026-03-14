import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { styles, btn } from '../../styles';

const WORKOUT_OPTIONS = [
  'Weightlifting', 'Cardio', 'CrossFit', 'Yoga', 'Group Classes', 'Sports',
];

export default function ProfileSetup() {
  const navigate = useNavigate();
  const [gyms, setGyms] = useState([]);
  const [profileId, setProfileId] = useState(null); // null = creating new
  const [form, setForm] = useState({
    display_name: '',
    age: '',
    bio: '',
    gym_id: '',
    workout_types: [],
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Load gyms and existing profile on mount
  useEffect(() => {
    async function load() {
      try {
        const [gymsRes, profileRes] = await Promise.allSettled([
          api.get('/gyms'),
          api.get('/profiles/me'),
        ]);

        if (gymsRes.status === 'fulfilled') setGyms(gymsRes.value.data);

        if (profileRes.status === 'fulfilled') {
          const p = profileRes.value.data;
          setProfileId(p.id);
          setForm({
            display_name: p.display_name || '',
            age: p.age || '',
            bio: p.bio || '',
            gym_id: p.gym_id || '',
            workout_types: p.workout_types || [],
          });
        }
      } finally {
        setFetching(false);
      }
    }
    load();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const toggleWorkout = (type) => {
    setForm((prev) => ({
      ...prev,
      workout_types: prev.workout_types.includes(type)
        ? prev.workout_types.filter((t) => t !== type)
        : [...prev.workout_types, type],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const payload = {
      ...form,
      age: form.age ? parseInt(form.age, 10) : null,
      gym_id: form.gym_id ? parseInt(form.gym_id, 10) : null,
    };

    try {
      if (profileId) {
        await api.put(`/profiles/${profileId}`, payload);
      } else {
        await api.post('/profiles', payload);
      }
      setSuccess('Profile saved!');
      setTimeout(() => navigate('/browse'), 1000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div style={styles.centerPage}><p>Loading…</p></div>;

  return (
    <div style={styles.centerPage}>
      <div style={{ ...styles.card, maxWidth: 500 }}>
        <h2 style={styles.heading}>{profileId ? 'Edit Profile' : 'Set Up Your Profile'}</h2>

        {error && <p style={styles.error}>{error}</p>}
        {success && <p style={styles.success}>{success}</p>}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Display Name *</label>
          <input
            style={styles.input}
            name="display_name"
            placeholder="How you'll appear to others"
            value={form.display_name}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Age</label>
          <input
            style={styles.input}
            name="age"
            type="number"
            placeholder="Your age"
            min={18}
            max={120}
            value={form.age}
            onChange={handleChange}
          />

          <label style={styles.label}>Bio</label>
          <textarea
            style={{ ...styles.input, height: 90, resize: 'vertical' }}
            name="bio"
            placeholder="Tell people about yourself and your fitness goals…"
            value={form.bio}
            onChange={handleChange}
          />

          <label style={styles.label}>Gym</label>
          <select style={styles.input} name="gym_id" value={form.gym_id} onChange={handleChange}>
            <option value="">Select your gym…</option>
            {gyms.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>

          <label style={styles.label}>Workout Types</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {WORKOUT_OPTIONS.map((type) => {
              const active = form.workout_types.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleWorkout(type)}
                  style={active ? btn.chipActive : btn.chip}
                >
                  {type}
                </button>
              );
            })}
          </div>

          <button style={btn.primary} type="submit" disabled={loading}>
            {loading ? 'Saving…' : profileId ? 'Save Changes' : 'Create Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
