// Express app: middleware + routes
const express = require('express');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const notesRoutes = require('./routes/notesRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Body parser
app.use(express.json());

// Simple request logger
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.originalUrl}`);
  next();
});

// Serves the chat test page at http://localhost:PORT
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check
app.get('/api', (req, res) => {
  res.json({ success: true, message: 'Secure Connect API is running' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/admin', adminRoutes);

// Error handling (must be last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
