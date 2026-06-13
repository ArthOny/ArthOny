'use strict';

const express = require('express');
const { getDb, audit } = require('../db');
const { buyPhoneNumber, releasePhoneNumber } = require('../services/twilio');

const router = express.Router();

/**
 * GET /admin/numbers
 * Returns all phone numbers and their assignment status.
 */
router.get('/', (req, res) => {
  const db = getDb();
  const numbers = db.prepare(`
    SELECT pn.*, u.name AS assigned_to_name, u.email AS assigned_to_email
    FROM phone_numbers pn
    LEFT JOIN users u ON pn.user_id = u.id
    ORDER BY pn.created_at DESC
  `).all();
  res.json(numbers);
});

/**
 * POST /admin/numbers/provision
 * Body: { country_code?, area_code? }
 *
 * Buys a new number from Twilio and adds it to the pool.
 */
router.post('/provision', async (req, res) => {
  const { country_code = 'US', area_code } = req.body;

  let purchased;
  try {
    purchased = await buyPhoneNumber(country_code, area_code);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to provision number', detail: err.message });
  }

  const db = getDb();
  const result = db.prepare(`
    INSERT INTO phone_numbers (number, twilio_sid, friendly_name)
    VALUES (?, ?, ?)
  `).run(purchased.number, purchased.sid, purchased.friendlyName);

  const row = db.prepare('SELECT * FROM phone_numbers WHERE id = ?').get(result.lastInsertRowid);
  audit('number.provisioned', null, { number: purchased.number, sid: purchased.sid });
  res.status(201).json(row);
});

/**
 * POST /admin/numbers/:id/assign
 * Body: { user_id }
 *
 * Assigns a number from the pool to a user and updates their caller ID.
 */
router.post('/:id/assign', (req, res) => {
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id is required' });

  const db = getDb();
  const number = db.prepare('SELECT * FROM phone_numbers WHERE id = ?').get(req.params.id);
  if (!number) return res.status(404).json({ error: 'Number not found' });
  if (number.user_id) return res.status(409).json({ error: 'Number already assigned' });

  const user = db.prepare('SELECT * FROM users WHERE id = ? AND active = 1').get(user_id);
  if (!user) return res.status(404).json({ error: 'User not found or inactive' });

  const now = new Date().toISOString();
  db.prepare('UPDATE phone_numbers SET user_id = ?, assigned_at = ? WHERE id = ?')
    .run(user_id, now, req.params.id);

  db.prepare('UPDATE users SET phone_number = ?, updated_at = ? WHERE id = ?')
    .run(number.number, now, user_id);

  audit('number.assigned', user_id, { number: number.number, number_id: number.id });
  res.json({ number: number.number, assigned_to: user_id });
});

/**
 * POST /admin/numbers/:id/unassign
 *
 * Unassigns a number from its current user.
 */
router.post('/:id/unassign', (req, res) => {
  const db = getDb();
  const number = db.prepare('SELECT * FROM phone_numbers WHERE id = ?').get(req.params.id);
  if (!number) return res.status(404).json({ error: 'Number not found' });
  if (!number.user_id) return res.status(409).json({ error: 'Number not assigned' });

  const now = new Date().toISOString();
  const prevUserId = number.user_id;

  db.prepare('UPDATE phone_numbers SET user_id = NULL, assigned_at = NULL WHERE id = ?')
    .run(req.params.id);
  db.prepare('UPDATE users SET phone_number = NULL, updated_at = ? WHERE id = ? AND phone_number = ?')
    .run(now, prevUserId, number.number);

  audit('number.unassigned', prevUserId, { number: number.number });
  res.json({ unassigned: true });
});

/**
 * DELETE /admin/numbers/:id
 *
 * Releases the number back to Twilio and removes it from the pool.
 * Will fail if the number is currently assigned.
 */
router.delete('/:id', async (req, res) => {
  const db = getDb();
  const number = db.prepare('SELECT * FROM phone_numbers WHERE id = ?').get(req.params.id);
  if (!number) return res.status(404).json({ error: 'Number not found' });

  if (number.user_id && !req.query.force) {
    return res.status(409).json({
      error: 'Number is currently assigned. Unassign first or pass ?force=1',
    });
  }

  try {
    await releasePhoneNumber(number.twilio_sid);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to release number in Twilio', detail: err.message });
  }

  db.prepare('DELETE FROM phone_numbers WHERE id = ?').run(req.params.id);
  audit('number.released', number.user_id, { number: number.number });
  res.json({ released: true });
});

module.exports = router;
