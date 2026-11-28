'use strict';

const eventData = require('../data/events');

function listUpcomingEvents() {
  return eventData.findUpcomingEvents(new Date().toISOString());
}

module.exports = { listUpcomingEvents };
