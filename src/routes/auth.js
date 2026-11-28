'use strict';

const express = require('express');
const { authenticate, getCurrentUser } = require('../services/auth');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const user = await authenticate(req.body?.email, req.body?.password);
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    req.session.regenerate(err => {
      if (err) return next(err);
      req.session.userId = user.id;
      req.session.save(err => {
        if (err) return next(err);
        res.json({ user: { email: user.email, role: user.role }, redirect: '/events' });
      });
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', (req, res) => {
  const user = getCurrentUser(req.session?.userId);
  if (!user) return res.status(401).json({ error: 'Sign in first' });
  res.json({ user });
});

router.post('/logout', (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie('campus.sid');
    res.json({ ok: true });
  });
});

module.exports = router;
