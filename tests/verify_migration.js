'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');

// Set up a temporary database path
const tempDbPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'migration-test-')), 'test.db');
process.env.DB_PATH = tempDbPath;

console.log(`Using temporary database: ${tempDbPath}`);

const { db, closeDatabase } = require('../src/data/db');

try {
  // 1. Seed necessary data
  db.prepare("INSERT INTO users (email, password_hash, role) VALUES ('test@example.com', 'hash', 'member')").run();
  db.prepare("INSERT INTO users (email, password_hash, role) VALUES ('test2@example.com', 'hash', 'member')").run();
  db.prepare("INSERT INTO clubs (name) VALUES ('Test Club')").run();
  
  // Create an event with capacity 1
  db.prepare("INSERT INTO events (club_id, title, starts_at, location, capacity) VALUES (1, 'Small Event', '2026-11-18T10:00:00Z', 'Room 1', 1)").run();

  console.log('--- Starting Migration Tests ---');

  // Test 1: Successful registration when place is available
  console.log('Test 1: Successful registration...');
  db.prepare("INSERT INTO registrations (user_id, event_id) VALUES (1, 1)").run();
  const count = db.prepare("SELECT COUNT(*) as count FROM registrations WHERE event_id = 1").get().count;
  assert.equal(count, 1, 'Should have 1 registration');
  console.log('Result: PASS');

  // Test 2: Duplicate registration should fail (AC-3/18)
  console.log('Test 2: Duplicate registration (should fail)...');
  assert.throws(() => {
    db.prepare("INSERT INTO registrations (user_id, event_id) VALUES (1, 1)").run();
  }, { message: /UNIQUE constraint failed/ }, 'Should fail with UNIQUE constraint');
  console.log('Result: PASS');

  // Test 3: Full event should reject another registration (AC-2/17)
  console.log('Test 3: Full event registration (should fail)...');
  assert.throws(() => {
    db.prepare("INSERT INTO registrations (user_id, event_id) VALUES (2, 1)").run();
  }, { message: /This event is full/ }, 'Should fail with "This event is full" message from trigger');
  console.log('Result: PASS');

  console.log('--- All Migration Tests Passed ---');

} finally {
  closeDatabase();
  // Cleanup
  if (fs.existsSync(tempDbPath)) {
    fs.rmSync(path.dirname(tempDbPath), { recursive: true, force: true });
  }
}
