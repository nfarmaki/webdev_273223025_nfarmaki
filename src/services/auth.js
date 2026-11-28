'use strict';

const bcrypt = require('bcryptjs');
const users = require('../data/users');

async function authenticate(email, password) {
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || password.length === 0 || password.length > 200) return null;
  const user = users.findUserByEmail(normalizedEmail);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) return null;
  return { id: user.id, email: user.email, role: user.role };
}

function getCurrentUser(id) {
  if (!Number.isInteger(id)) return null;
  return users.findUserById(id) || null;
}

module.exports = { authenticate, getCurrentUser };
