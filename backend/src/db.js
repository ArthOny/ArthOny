'use strict';

// node:sqlite is built into Node.js >= 22.5 — no native compilation needed
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'clearline.db');

let _db;

function getDb() {
  if (_db) return _db;

  _db = new DatabaseSync(DB_PATH);
  _db.exec('PRAGMA journal_mode = WAL');
  _db.exec('PRAGMA foreign_keys = ON');

  _db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id                    INTEGER PRIMARY KEY AUTOINCREMENT,
      name                  TEXT NOT NULL,
      email                 TEXT UNIQUE NOT NULL,
      sip_username          TEXT UNIQUE NOT NULL,
      sip_password          TEXT NOT NULL,
      provision_token       TEXT UNIQUE NOT NULL,
      twilio_credential_sid TEXT,
      phone_number          TEXT,
      active                INTEGER NOT NULL DEFAULT 1,
      created_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS phone_numbers (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      number        TEXT UNIQUE NOT NULL,
      twilio_sid    TEXT NOT NULL,
      friendly_name TEXT,
      user_id       INTEGER REFERENCES users(id) ON DELETE SET NULL,
      assigned_at   DATETIME,
      created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      event      TEXT NOT NULL,
      user_id    INTEGER,
      detail     TEXT,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_users_provision_token ON users(provision_token);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_phone_numbers_user_id ON phone_numbers(user_id);
    CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON audit_log(user_id);
  `);

  return _db;
}

function audit(event, userId, detail) {
  const db = getDb();
  db.prepare(
    'INSERT INTO audit_log (event, user_id, detail) VALUES (?, ?, ?)'
  ).run(event, userId ?? null, detail ? JSON.stringify(detail) : null);
}

module.exports = { getDb, audit };
