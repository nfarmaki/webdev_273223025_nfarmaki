'use strict';

const grid = document.querySelector('#events');
const status = document.querySelector('#status');
const count = document.querySelector('#event-count');
const errorActions = document.querySelector('#error-actions');

function showStatus(message, isError = false) {
  status.hidden = false;
  status.textContent = message;
  status.classList.toggle('error', isError);
}

function makeLine(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function makeEventCard(event) {
  const card = document.createElement('article');
  card.className = 'event-card';
  const top = document.createElement('div');
  top.className = 'event-card-top';
  top.append(makeLine('span', 'club-pill', event.club));
  const when = new Date(event.startsAt).toLocaleString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
  card.append(top, makeLine('h3', '', event.title), makeLine('p', 'event-date', '📅  ' + when),
    makeLine('p', 'event-place', '📍  ' + event.location));
  const footer = document.createElement('div');
  footer.className = 'card-footer';
  footer.append(makeLine('span', 'spaces', `${event.remainingPlaces} of ${event.capacity} places available`));
  card.append(footer);
  return card;
}

async function loadEvents() {
  grid.replaceChildren();
  count.hidden = true;
  errorActions.hidden = true;
  showStatus('Loading events…');
  try {
    const [userResponse, response] = await Promise.all([
      fetch('/api/auth/me'), fetch('/api/events')
    ]);
    if (response.status === 401 || userResponse.status === 401) {
      window.location.replace('/login');
      return;
    }
    if (!response.ok || !userResponse.ok) throw new Error('Unable to load upcoming events.');
    const { user } = await userResponse.json();
    const { events } = await response.json();
    document.querySelector('#user-email').textContent = user.email;
    if (!Array.isArray(events)) throw new Error('Unexpected server response');
    status.hidden = true;
    count.hidden = false;
    count.textContent = `${events.length} events`;
    if (!events.length) {
      showStatus('There are no upcoming events yet. Check back soon!');
      return;
    }
    grid.append(...events.map(makeEventCard));
  } catch (err) {
    showStatus(err.message || 'Could not load events.', true);
    errorActions.hidden = false;
  }
}

document.querySelector('#retry').addEventListener('click', loadEvents);
document.querySelector('#logout').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.assign('/login');
});
loadEvents();
