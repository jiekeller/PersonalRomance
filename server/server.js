require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Personal Romance API' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/gyms', require('./routes/gyms'));
app.use('/api/profiles', require('./routes/profiles'));
// app.use('/api/users', require('./routes/users'));
app.use('/api/swipes', require('./routes/swipes'));
app.use('/api/matches', require('./routes/matches'));
app.use('/api/messages', require('./routes/messages'));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
