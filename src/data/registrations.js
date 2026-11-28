'use strict';

const { db } = require('./db');

// All SQL for registrations stays in the data layer.
function withWriteTransaction(work) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function findUser(userId) {
  return db.prepare('SELECT id, role FROM users WHERE id = ?').get(userId);
}

function findEvent(eventId) {
  return db.prepare('SELECT id, title, starts_at, capacity FROM events WHERE id = ?').get(eventId);
}

function findRegistration(userId, eventId) {
  return db.prepare('SELECT id FROM registrations WHERE user_id = ? AND event_id = ?')
    .get(userId, eventId);
}

function findRegistrationById(registrationId) {
  return db.prepare('SELECT id, user_id, event_id FROM registrations WHERE id = ?')
    .get(registrationId);
}

function countForEvent(eventId) {
  return db.prepare('SELECT COUNT(*) AS total FROM registrations WHERE event_id = ?')
    .get(eventId).total;
}

function insert(userId, eventId) {
  return db.prepare('INSERT INTO registrations (user_id, event_id) VALUES (?, ?)')
    .run(userId, eventId);
}

function remove(registrationId) {
  return db.prepare('DELETE FROM registrations WHERE id = ?').run(registrationId);
}

function listForUser(userId) {
  return db.prepare(`
    SELECT r.id AS registrationId, r.event_id AS eventId,
           e.title, e.starts_at AS startsAt, e.location
    FROM registrations AS r
    JOIN events AS e ON e.id = r.event_id
    WHERE r.user_id = ?
    ORDER BY e.starts_at ASC, r.id ASC
  `).all(userId);
}

module.exports = {
  withWriteTransaction, findUser, findEvent, findRegistration,
  findRegistrationById, countForEvent, insert, remove, listForUser
};
