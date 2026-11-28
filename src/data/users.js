'use strict';

const { db } = require('./db');

function findUserByEmail(email) {
  return db.prepare('SELECT id, email, password_hash, role FROM users WHERE email = ?').get(email);
}

function findUserById(id) {
  return db.prepare('SELECT id, email, role FROM users WHERE id = ?').get(id);
}

module.exports = { findUserByEmail, findUserById };
