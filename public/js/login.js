'use strict';

const form = document.querySelector('#login-form');
const submit = document.querySelector('#submit');
const error = document.querySelector('#form-error');

form.addEventListener('submit', async event => {
  event.preventDefault();
  error.hidden = true;
  submit.disabled = true;
  submit.textContent = 'Signing in…';
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ email: form.elements.namedItem('email').value, password: form.elements.namedItem('password').value })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not sign in');
    window.location.assign('/events');
  } catch (err) {
    error.textContent = err.message;
    error.hidden = false;
  } finally {
    submit.disabled = false;
    submit.textContent = 'Sign in →';
  }
});
