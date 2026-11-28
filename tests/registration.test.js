'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Never touch the application's real SQLite file.
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'campus-registration-test-'));
process.env.DB_PATH = path.join(tempDir, 'registration.db');

const { db, closeDatabase } = require('../src/data/db');
const { register, cancel, listForUser } = require('../src/services/registration');

let alice;
let bob;
let eventId;

function createUser(email) {
  const result = db.prepare(
    "INSERT INTO users (email, password_hash, role) VALUES (?, 'test-only-hash', 'member')"
  ).run(email);
  return Number(result.lastInsertRowid);
}

function registrationCount() {
  return db.prepare('SELECT COUNT(*) AS total FROM registrations WHERE event_id = ?')
    .get(eventId).total;
}

test.beforeEach(() => {
  db.exec('DELETE FROM registrations; DELETE FROM events; DELETE FROM clubs; DELETE FROM users;');
  alice = createUser('alice@example.com');
  bob = createUser('bob@example.com');
  const club = db.prepare('INSERT INTO clubs (name) VALUES (?)').run('Computing Club');
  const startsAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  eventId = Number(db.prepare(
    'INSERT INTO events (club_id, title, starts_at, location, capacity) VALUES (?, ?, ?, ?, ?)'
  ).run(Number(club.lastInsertRowid), 'Web Workshop', startsAt, 'Campus Room 1', 1).lastInsertRowid);
});

test.after(() => {
  closeDatabase();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

test('AC-16 a member can register while a place is available', () => {
  const result = register(alice, eventId);
  assert.ok(result.registrationId > 0);
  assert.equal(registrationCount(), 1);
  assert.equal(listForUser(alice).length, 1);
});

test('AC-2 AC-17 a full event refuses another registration with 409', () => {
  register(alice, eventId);
  assert.throws(() => register(bob, eventId), error =>
    error.status === 409 && error.message === 'This event is full');
  assert.equal(registrationCount(), 1);
});

test('AC-3 AC-18 registering twice is rejected without another row', () => {
  register(alice, eventId);
  assert.throws(() => register(alice, eventId), error =>
    error.status === 409 && error.message === 'Already registered');
  assert.equal(registrationCount(), 1);
});

test('AC-4 AC-19 a member can cancel their own registration', () => {
  const result = register(alice, eventId);
  assert.equal(cancel(alice, result.registrationId), true);
  assert.equal(registrationCount(), 0);
});

test('AC-20 a member cannot cancel another user registration', () => {
  const result = register(alice, eventId);
  assert.throws(() => cancel(bob, result.registrationId), error =>
    error.status === 403 && error.message === 'Forbidden');
  assert.equal(registrationCount(), 1);
});

test('AC-21 service rejects a missing user identity', () => {
  assert.throws(() => register(null, eventId), error => error.status === 401);
  assert.equal(registrationCount(), 0);
});

test('registration service refuses a past event', () => {
  db.prepare('UPDATE events SET starts_at = ? WHERE id = ?')
    .run(new Date(Date.now() - 3600000).toISOString(), eventId);
  assert.throws(() => register(alice, eventId), error => error.status === 409);
  assert.equal(registrationCount(), 0);
});

test('database trigger blocks overbooking even when inserting directly', () => {
  register(alice, eventId);
  assert.throws(() => db.prepare(
    'INSERT INTO registrations (user_id, event_id) VALUES (?, ?)'
  ).run(bob, eventId), /This event is full/);
  assert.equal(registrationCount(), 1);
});
