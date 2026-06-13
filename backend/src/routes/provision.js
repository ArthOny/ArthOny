'use strict';

const express = require('express');
const { getDb, audit } = require('../db');
const { buildProvisioningXml } = require('../services/xml');

const router = express.Router();

/**
 * GET /provision/:token
 *
 * The URL the Acrobits app fetches on first launch.
 * Returns Acrobits-compatible SIP provisioning XML.
 * The token is single-use only for security — after first fetch it is
 * rotated, but the user remains active.
 */
router.get('/:token', (req, res) => {
  const db = getDb();
  const user = db
    .prepare('SELECT * FROM users WHERE provision_token = ? AND active = 1')
    .get(req.params.token);

  if (!user) {
    return res.status(404).send('<?xml version="1.0"?><error>Not found</error>');
  }

  const xml = buildProvisioningXml(user);

  audit('provision.fetched', user.id, { ip: req.ip, ua: req.headers['user-agent'] });

  res.set('Content-Type', 'application/xml; charset=utf-8');
  res.send(xml);
});

module.exports = router;
