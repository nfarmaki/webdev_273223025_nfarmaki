'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'campus-connect-test-'));
process.env.DB_PATH = path.join(tempDir, 'test.db');
process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'local-testing-only-not-a-production-secret';

const { db, closeDatabase } = require('../src/data/db');
const { createApp } = require('../src/app');
const app = createApp();

let server;
let base;
let authCookie;

test.before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise(resolve => server.close(resolve));
  closeDatabase();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

async function login(email = 'student@example.com', password = 'Campus123!') {
  const response = await fetch(base + '/api/auth/login', {
    method: 'POST', redirect: 'manual',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return response;
}

test('AC-11 unauthenticated visitors are redirected and API returns 401', async () => {
  const page = await fetch(base + '/events', { redirect: 'manual' });
  assert.equal(page.status, 302);
  assert.equal(page.headers.get('location'), '/login');
  const api = await fetch(base + '/api/events');
  assert.equal(api.status, 401);
  assert.ok(!(await api.text()).includes('Robotics Workshop'));
});

test('AC-12 valid password sign-in shows three seeded events from database', async () => {
  const response = await login();
  assert.equal(response.status, 200);
  authCookie = response.headers.get('set-cookie').split(';')[0];
  const page = await fetch(base + '/events', { headers: { cookie: authCookie }, redirect: 'manual' });
  assert.equal(page.status, 200);
  const api = await fetch(base + '/api/events', { headers: { cookie: authCookie } });
  const { events } = await api.json();
  assert.equal(events.length, 3);
  for (const event of events) {
    assert.ok(event.title && event.club && event.startsAt);
    assert.equal(event.remainingPlaces, event.capacity);
  }
});

test('AC-13 deleting one event row removes it from the API, then restoring returns it', async () => {
  const original = db.prepare('SELECT * FROM events WHERE title = ?').get('Robotics Workshop');
  assert.ok(original);
  db.prepare('DELETE FROM events WHERE id = ?').run(original.id);
  let response = await fetch(base + '/api/events', { headers: { cookie: authCookie } });
  let { events } = await response.json();
  assert.equal(events.length, 2);
  assert.ok(!events.some(event => event.title === original.title));
  db.prepare('INSERT INTO events(id, club_id, title, starts_at, location, capacity) VALUES (?, ?, ?, ?, ?, ?)')
    .run(original.id, original.club_id, original.title, original.starts_at, original.location, original.capacity);
  response = await fetch(base + '/api/events', { headers: { cookie: authCookie } });
  ({ events } = await response.json());
  assert.equal(events.length, 3);
});

test('AC-14 wrong password returns error and does not create a session', async () => {
  const response = await login('student@example.com', 'incorrect-password');
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error, 'Invalid email or password');
  assert.equal(response.headers.get('set-cookie'), null);
});

test('AC-15 past events never appear in the upcoming list', async () => {
  const response = await fetch(base + '/api/events', { headers: { cookie: authCookie } });
  const { events } = await response.json();
  assert.equal(events.length, 3);
  assert.ok(events.every(event => Date.parse(event.startsAt) > Date.now()));
  assert.ok(!events.some(event => event.title === 'Past Demo Event'));
});
