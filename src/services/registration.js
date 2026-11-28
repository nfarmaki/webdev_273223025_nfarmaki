'use strict';

const data = require('../data/registrations');

class RegistrationError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'RegistrationError';
    this.status = status;
  }
}

function requireMember(userId) {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new RegistrationError(401, 'Sign in first');
  }
  const user = data.findUser(userId);
  if (!user) throw new RegistrationError(401, 'Sign in first');
  if (user.role !== 'member') throw new RegistrationError(403, 'Forbidden');
}

function register(userId, eventId) {
  requireMember(userId);
  if (!Number.isSafeInteger(eventId) || eventId <= 0) {
    throw new RegistrationError(400, 'Invalid event ID');
  }

  // BEGIN IMMEDIATE serializes writers so the capacity check and INSERT
  // are one atomic operation; the SQLite trigger is a second safeguard.
  try {
    return data.withWriteTransaction(() => {
      const event = data.findEvent(eventId);
      if (!event) throw new RegistrationError(404, 'Event not found');
      const startTime = Date.parse(event.starts_at);
      if (!Number.isFinite(startTime) || startTime <= Date.now()) {
        throw new RegistrationError(409, 'Registration is closed');
      }
      if (data.findRegistration(userId, eventId)) {
        throw new RegistrationError(409, 'Already registered');
      }
      if (data.countForEvent(eventId) >= event.capacity) {
        throw new RegistrationError(409, 'This event is full');
      }
      const result = data.insert(userId, eventId);
      return { registrationId: Number(result.lastInsertRowid), userId, eventId };
    });
  } catch (error) {
    if (error instanceof RegistrationError) throw error;
    // Also translate the database's own safety constraints into API-friendly errors.
    if (String(error.message).includes('This event is full')) {
      throw new RegistrationError(409, 'This event is full');
    }
    if (String(error.message).includes('UNIQUE constraint failed: registrations.user_id, registrations.event_id')) {
      throw new RegistrationError(409, 'Already registered');
    }
    throw error;
  }
}

function cancel(userId, registrationId) {
  requireMember(userId);
  if (!Number.isSafeInteger(registrationId) || registrationId <= 0) {
    throw new RegistrationError(400, 'Invalid registration ID');
  }
  return data.withWriteTransaction(() => {
    const registration = data.findRegistrationById(registrationId);
    if (!registration) throw new RegistrationError(404, 'Registration not found');
    if (registration.user_id !== userId) {
      throw new RegistrationError(403, 'Forbidden');
    }
    data.remove(registrationId);
    return true;
  });
}

function listForUser(userId) {
  requireMember(userId);
  return data.listForUser(userId);
}

module.exports = { RegistrationError, register, cancel, listForUser };
