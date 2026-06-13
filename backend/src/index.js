'use strict';

require('dotenv').config();

const express = require('express');
const { getDb } = require('./db');
const adminAuth = require('./middleware/adminAuth');
const provisionRouter = require('./routes/provision');
const usersRouter = require('./routes/users');
const numbersRouter = require('./routes/numbers');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);
app.use(express.json());

// Initialise DB on startup
getDb();

// Public route — no auth — Acrobits fetches this
app.use('/provision', provisionRouter);

// Protected admin API
app.use('/admin/users', adminAuth, usersRouter);
app.use('/admin/numbers', adminAuth, numbersRouter);

// Audit log read
app.get('/admin/audit', adminAuth, (req, res) => {
  const db = getDb();
  const limit = Math.min(parseInt(req.query.limit) || 100, 500);
  const offset = parseInt(req.query.offset) || 0;
  const rows = db.prepare(
    'SELECT * FROM audit_log ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(limit, offset);
  res.json(rows);
});

// Health check — useful for load balancer / uptime monitors
app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// Catch-all 404
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`ClearLine provisioning server listening on port ${PORT}`);
  console.log(`  Health : http://localhost:${PORT}/health`);
  console.log(`  Admin  : http://localhost:${PORT}/admin/users  (Bearer ${process.env.ADMIN_TOKEN || 'changeme'})`);
});
