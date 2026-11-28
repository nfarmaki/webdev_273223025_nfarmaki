'use strict';

const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');
const { seedDemoData } = require('./data/seed');
const { getCurrentUser } = require('./services/auth');
const authRouter = require('./routes/auth');
const eventsRouter = require('./routes/events');

function createApp() {
  if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is required in production');
  }

  seedDemoData();
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: false, limit: '10kb' }));
  app.use(session({
    name: 'campus.sid',
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  }));

  const views = path.join(__dirname, 'views');
  const staticFiles = path.join(__dirname, '..', 'public');
  app.get('/', (req, res) => res.redirect(req.session?.userId ? '/events' : '/login'));
  app.get('/login', (req, res) => {
    if (getCurrentUser(req.session?.userId)) return res.redirect('/events');
    res.sendFile(path.join(views, 'login.html'));
  });
  app.get('/events', (req, res) => {
    if (!getCurrentUser(req.session?.userId)) return res.redirect('/login');
    res.set('Cache-Control', 'no-store');
    res.sendFile(path.join(views, 'events.html'));
  });

  app.use('/api/auth', authRouter);
  app.use('/api/events', eventsRouter);
  app.use('/static', express.static(staticFiles, { index: false }));
  app.use((err, req, res, _next) => {
    console.error('Request failed:', err.message);
    if (res.headersSent) return;
    res.status(500).json({ error: 'Server error. Please try again.' });
  });
  return app;
}

module.exports = { createApp };
