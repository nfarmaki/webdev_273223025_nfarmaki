'use strict';

const bcrypt = require('bcryptjs');
const { db } = require('./db');

function seedDemoData() {
  // The demo account is for local development only, never for production.
  if (process.env.NODE_ENV === 'production') return;

  if (db.prepare('SELECT COUNT(*) AS count FROM users').get().count === 0) {
    db.prepare('INSERT INTO users(email, password_hash, role) VALUES (?, ?, ?)').run(
      'student@example.com', bcrypt.hashSync('Campus123!', 10), 'member'
    );
  }

  if (db.prepare('SELECT COUNT(*) AS count FROM clubs').get().count === 0) {
    const insertClub = db.prepare('INSERT INTO clubs(name) VALUES (?)');
    insertClub.run('Robotics Club');
    insertClub.run('Programming Society');
    insertClub.run('Photography Club');
  }

  // Seed once only. A deleted event stays deleted until restored manually.
  if (db.prepare('SELECT COUNT(*) AS count FROM events').get().count === 0) {
    const clubId = db.prepare('SELECT id FROM clubs WHERE name = ?');
    const insertEvent = db.prepare(
      'INSERT INTO events(club_id, title, starts_at, location, capacity) VALUES (?, ?, ?, ?, ?)'
    );
    const dateInDays = days => new Date(Date.now() + days * 86400000).toISOString();
    insertEvent.run(clubId.get('Robotics Club').id, 'Robotics Workshop', dateInDays(3), 'Lab 2201', 24);
    insertEvent.run(clubId.get('Programming Society').id, 'Hackathon Kickoff', dateInDays(7), 'Main Auditorium', 60);
    insertEvent.run(clubId.get('Photography Club').id, 'Campus Photo Walk', dateInDays(12), 'North Campus Entrance', 18);
    insertEvent.run(clubId.get('Robotics Club').id, 'Past Demo Event', dateInDays(-3), 'Old Lab', 15);
  }
}

module.exports = { seedDemoData };
