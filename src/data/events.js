'use strict';

const { db } = require('./db');

function findUpcomingEvents(nowISO) {
  return db.prepare(`
    SELECT e.id, e.title, e.starts_at AS startsAt,
           e.location, e.capacity, c.name AS club,
           e.capacity - (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS remainingPlaces
    FROM events e JOIN clubs c ON c.id = e.club_id
    WHERE e.starts_at > ?
    ORDER BY e.starts_at ASC, e.id ASC
  `).all(nowISO);
}

module.exports = { findUpcomingEvents };
