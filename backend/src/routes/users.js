'use strict';

const express = require('express');
const { getDb, audit } = require('../db');
const { generateSipUsername, generateSipPassword, generateProvisionToken } = require('../services/credentials');
const { createSipCredential, deleteSipCredential, updateSipCredential } = require('../services/twilio');

const router = express.Router();

/**
 * POST /admin/users
 * Body: { name, email, phone_number? }
 *
 * Creates a new user, generates SIP credentials, registers them with Twilio,
 * and returns the provisioning URL the user will enter in Acrobits.
 */
router.post('/', async (req, res) => {
  const { name, email, phone_number } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'name and email are required' });

  const db = getDb();

  const sipUsername = generateSipUsername(name);
  const sipPassword = generateSipPassword();
  const provisionToken = generateProvisionToken();

  let twilioCredentialSid = null;
  try {
    twilioCredentialSid = await createSipCredential(sipUsername, sipPassword);
  } catch (err) {
    console.error('Twilio credential creation failed:', err.message);
    // Proceed without Twilio credential — operator can retry via PATCH
  }

  try {
    const result = db.prepare(`
      INSERT INTO users (name, email, sip_username, sip_password, provision_token, twilio_credential_sid, phone_number)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, email, sipUsername, sipPassword, provisionToken, twilioCredentialSid, phone_number ?? null);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    audit('user.created', user.id, { email });

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      sip_username: user.sip_username,
      phone_number: user.phone_number,
      provision_url: `${baseUrl}/provision/${provisionToken}`,
      twilio_credential_sid: twilioCredentialSid,
      created_at: user.created_at,
    });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed: users.email')) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    throw err;
  }
});

/**
 * GET /admin/users
 * Returns all users (passwords excluded).
 */
router.get('/', (req, res) => {
  const db = getDb();
  const users = db.prepare(`
    SELECT id, name, email, sip_username, phone_number, active,
           twilio_credential_sid, provision_token, created_at, updated_at
    FROM users
    ORDER BY created_at DESC
  `).all();

  const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
  const out = users.map((u) => ({
    ...u,
    provision_url: `${baseUrl}/provision/${u.provision_token}`,
  }));

  res.json(out);
});

/**
 * GET /admin/users/:id
 */
router.get('/:id', (req, res) => {
  const db = getDb();
  const user = db.prepare(`
    SELECT id, name, email, sip_username, phone_number, active,
           twilio_credential_sid, provision_token, created_at, updated_at
    FROM users WHERE id = ?
  `).get(req.params.id);

  if (!user) return res.status(404).json({ error: 'Not found' });

  const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
  res.json({ ...user, provision_url: `${baseUrl}/provision/${user.provision_token}` });
});

/**
 * PATCH /admin/users/:id
 * Body: { name?, email?, phone_number?, active? }
 *
 * Allows deactivation, number assignment, and name/email updates.
 */
router.patch('/:id', async (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });

  const { name, email, phone_number, active } = req.body;
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (email !== undefined) updates.email = email;
  if (phone_number !== undefined) updates.phone_number = phone_number;
  if (active !== undefined) updates.active = active ? 1 : 0;

  if (!Object.keys(updates).length) return res.status(400).json({ error: 'Nothing to update' });

  updates.updated_at = new Date().toISOString();
  const setClauses = Object.keys(updates).map((k) => `${k} = ?`).join(', ');
  db.prepare(`UPDATE users SET ${setClauses} WHERE id = ?`).run(...Object.values(updates), req.params.id);

  audit('user.updated', user.id, updates);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json({ id: updated.id, name: updated.name, email: updated.email, active: updated.active });
});

/**
 * POST /admin/users/:id/rotate-credentials
 *
 * Generates new SIP password and provision token, pushes updated password to Twilio.
 */
router.post('/:id/rotate-credentials', async (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });

  const newPassword = generateSipPassword();
  const newToken = generateProvisionToken();

  if (user.twilio_credential_sid) {
    try {
      await updateSipCredential(user.twilio_credential_sid, newPassword);
    } catch (err) {
      console.error('Twilio credential update failed:', err.message);
      return res.status(502).json({ error: 'Failed to update Twilio credential', detail: err.message });
    }
  }

  db.prepare(`
    UPDATE users SET sip_password = ?, provision_token = ?, updated_at = ?
    WHERE id = ?
  `).run(newPassword, newToken, new Date().toISOString(), user.id);

  audit('user.credentials_rotated', user.id, {});

  const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
  res.json({ provision_url: `${baseUrl}/provision/${newToken}` });
});

/**
 * DELETE /admin/users/:id
 *
 * Deactivates the user and removes their Twilio SIP credential.
 */
router.delete('/:id', async (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });

  if (user.twilio_credential_sid) {
    try {
      await deleteSipCredential(user.twilio_credential_sid);
    } catch (err) {
      console.error('Twilio credential deletion failed:', err.message);
    }
  }

  db.prepare('UPDATE users SET active = 0, updated_at = ? WHERE id = ?')
    .run(new Date().toISOString(), user.id);

  // Unassign any phone numbers
  db.prepare('UPDATE phone_numbers SET user_id = NULL, assigned_at = NULL WHERE user_id = ?')
    .run(user.id);

  audit('user.deactivated', user.id, { email: user.email });
  res.json({ deleted: true });
});

module.exports = router;
