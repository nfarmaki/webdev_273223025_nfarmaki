'use strict';

const express = require('express');
const { getCurrentUser } = require('../services/auth');
const { listUpcomingEvents } = require('../services/events');

const router = express.Router();

router.get('/', (req, res) => {
  const user = getCurrentUser(req.session?.userId);
  if (!user) return res.status(401).json({ error: 'Sign in first' });
  res.set('Cache-Control', 'no-store');
  res.json({ events: listUpcomingEvents() });
});

module.exports = router;
