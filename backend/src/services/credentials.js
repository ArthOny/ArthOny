'use strict';

const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

function generateSipUsername(name) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${slug}.${suffix}`;
}

function generateSipPassword() {
  return crypto.randomBytes(20).toString('base64url');
}

function generateProvisionToken() {
  return uuidv4();
}

module.exports = { generateSipUsername, generateSipPassword, generateProvisionToken };
