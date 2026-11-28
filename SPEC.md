# Club Events · Campus Connect

## Project option

Club events.

## Goals

- A student member signs in, browses upcoming club events, sees the remaining places, and registers or cancels a registration.
- An authorized club organizer creates and edits events with a date, location and capacity, and can view the members registered for their events.
- Registrations are stored in a relational database; the same capacity and permission rules apply to the REST API and MCP tools.
- Organizers can request an AI-generated event summary, review or edit it, and choose whether to save it.

## Non-goals

- No payments or ticket sales: every event is free.
- No email, SMS or push notifications: users check the website for updates.
- No native Android or iOS application: only a responsive web interface.
- No real-time chat, direct messaging or social feed.
- No attendance scanning or QR-code ticket validation.

## Constraints

- Use Node.js with Express for the REST API, plain HTML/CSS/JavaScript for the browser UI, and a relational SQLite database for local development; plan a PostgreSQL migration for deployment in Exercise 4.
- Store users, clubs, events and registrations in real database tables. Registrations form a many-to-many relationship between users and events, with a unique `(user_id, event_id)` constraint.
- Store passwords only as bcrypt hashes; never log plaintext passwords, API keys, OAuth secrets or session tokens.
- Use server-managed sessions with HttpOnly cookies, appropriate SameSite and Secure settings, and authorization checks on every protected action.
- Use separate `routes/`, `services/` and `data/` modules. Route handlers and MCP tools must call the same service functions for validation, authorization and capacity checks.
- Keep real secrets in local environment variables, never in Git. `.env.example` must contain only empty placeholders for `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GEMINI_API_KEY` and `SESSION_SECRET`.
- The initial Exercise 2 slice contains only password sign-in and a database-backed upcoming-events list; registration, Google sign-in, AI assistance and event management come later.

## The model feature

- Model: Gemini 3 Flash (`gemini-3-flash-preview`), text input and text output, called only by the server-side event-summary service.
- Input: An organizer explicitly selects **Suggest summary** and sends only the public event title, draft description, date and location; no account details or member registrations are sent to the model.
- Output: A short suggested promotional summary (maximum 80 words) and up to three topic tags. The organizer sees the suggestions in editable form fields and must click **Save** before anything is stored.
- When it fails: If the key is missing, the request exceeds 8 seconds, the provider returns 429/503, or the response is inaccurate or malformed, show **AI suggestion unavailable. Write the summary yourself.** Keep the organizer's original input, allow manual editing, and never auto-publish model output.

## Auth

- Local: Members and organizers sign in with email and password. Passwords are verified against bcrypt hashes; a successful login creates a server-side session and redirects to `/events`.
- Provider: Google sign-in using OpenID Connect and the server-side authorization-code flow with state verification; Google credentials are configured through environment variables.
- Linking: One `users` row represents one person. A Google identity is stored with a unique provider subject and linked to an existing password account only after the user signs into that account and explicitly approves linking. A matching email alone never silently links accounts; unverified provider emails cannot be used to link accounts. Subsequent Google and password sign-ins use the same user ID.

## MCP tools

| Tool | What it does | Who may call it |
| --- | --- | --- |
| `list_upcoming_events` | Lists future events with date, club, location, capacity and remaining places; calls the same listing service as `GET /api/events`. | Signed-in members and organizers |
| `my_event_registrations` | Lists the current user's event registrations without exposing anyone else's private registrations. | Signed-in user for their own account |
| `register_for_event` | Registers the current user only if places remain and they are not already registered; uses the same transactional registration service as the REST API. | Signed-in members |
| `cancel_event_registration` | Cancels the current user's existing registration and frees a place using the same cancellation service as the REST API. | Signed-in member who owns the registration |

The MCP server is an extension of Exercise 1 but reads this project's database. Each request uses the authenticated user's identity and role; an MCP client cannot bypass permissions or capacity limits.

## UI

- Stack: Responsive HTML, CSS and vanilla JavaScript served by Express; browser scripts call REST endpoints and show accessible, labeled controls.
- Screen 1 — `/login`: Email/password form, Google sign-in button, clear invalid-credential errors, and a redirect after success.
- Screen 2 — `/events`: Upcoming events list with title, date, club, location and free-place count; clicking an event opens its details.
- Screen 3 — `/events/:id`: Event details and a Register or Cancel button reflecting the user's registration; a full event disables registration with an explanation.
- Screen 4 — `/organizer/events`: Organizer-only event creation/editing, attendee list and optional AI summary suggestion.
- Every data screen supports four explicit states: loading (progress message), empty (helpful no-results text), error (retry action) and success (real data). Layout works on mobile and desktop and uses keyboard-accessible controls.
- Use `docs/UI.md` as the later graded UI checklist.

## Architecture

Planned for Exercise 3; filenames are the intended design and will be corrected to match the actual implementation.

Example request after implementation: a signed-in member loads `/events`. The browser's `public/js/events.js` requests `GET /api/events`; `src/routes/events.js` checks the session and calls `src/services/events.js`; that service calls `src/data/events.js` to read upcoming events from the database; the response is rendered by `public/js/events.js`. MCP `list_upcoming_events` must call `src/services/events.js`, not query the database directly.

Known layering exception at this stage: the Exercise 1 `mcp-server/server.js` still reads `lectures.json` directly. It is temporary and must be replaced with service-backed project-data tools when project MCP integration is built.

## Acceptance criteria

- [AC-1] A signed-in member who selects **Register** on an event with available places sees **Registration confirmed**; one row with their user ID and the event ID appears in `registrations`, and the free-place count decreases by one.
- [AC-2] A signed-in member who selects **Register** on a full event sees **This event is full**; the request returns 409 and no registration row is inserted.
- [AC-3] A member who presses **Register** twice for the same event sees **Already registered** on the second attempt; the API returns 409 and only one matching row remains in `registrations`.
- [AC-4] A member who cancels their own registration sees **Registration cancelled**; their row disappears from `registrations` and the event's free-place count increases by one.
- [AC-5] An organizer who creates an event with a title, future date, location and capacity sees the new event in their management list; one corresponding row is inserted in `events` with their club ID.
- [AC-6] A member who attempts `POST /api/events` sees **Forbidden** with HTTP 403; no new event row is inserted.
- [AC-7] An organizer who opens their own event management screen sees registered members; an ordinary member who requests the same attendee endpoint receives HTTP 403 and no attendee records.
- [AC-8] A user with an existing password account who explicitly links a verified Google identity can then sign in with either method; both sessions have the same user ID and there is still only one `users` row for that person.
- [AC-9] An organizer who requests an AI summary while `GEMINI_API_KEY` is absent sees **AI suggestion unavailable. Write the summary yourself.** Their typed fields remain unchanged and no event text is saved automatically.
- [AC-10] A signed-in member who calls MCP `register_for_event` for a full event receives the same **This event is full** outcome as the REST API, and no extra row appears in `registrations`.



### Slice 1: sign-in and the upcoming events list

- [AC-11] A visitor who opens `/events` without a session is redirected to `/login`, and `GET /api/events` without a session returns HTTP 401 with no event records.
- [AC-12] A user who enters a valid seeded email and password on `/login` reaches `/events` and sees exactly three seeded upcoming events with title, date, club and remaining places matching the database rows.
- [AC-13] A tester who deletes one of the three seeded events from the database and reloads `/events` sees that event disappear; restoring the seed row makes it appear again, proving the page is database-backed.
- [AC-14] A user who enters an incorrect password sees **Invalid email or password**, stays on `/login`, and does not receive an authenticated session.
- [AC-15] A signed-in member who opens `/events` sees no past events, even when the `events` table contains a seeded event with a date in the past.

### Slice 2: event registration and cancellation

- [AC-16] A signed-in member registers for an event with available places, sees "Registration confirmed", and one new row appears in registrations.

- [AC-17] A signed-in member attempts to register for a full event, receives HTTP 409 with "This event is full", and no registration row is created.

- [AC-18] A member attempts to register for the same event twice, receives HTTP 409 on the second attempt, and only one registration exists.

- [AC-19] A member cancels their own registration, receives HTTP 204, and their registration row is deleted.

- [AC-20] A signed-in member tries to cancel another member's registration, receives HTTP 403, and the existing registration remains unchanged.

- [AC-21] A visitor without a session tries to register, receives HTTP 401, and no registration is created.

## Traceability

Tests will be added from Exercise 3 onward. Each automated test must include its criterion ID in the test title.

| Criterion | Test |
| --- | --- |
| AC-1 | Pending: registration service test |
| AC-2 | Pending: full-capacity conflict test |
| AC-3 | Pending: duplicate registration test |
| AC-4 | Pending: cancellation test |
| AC-5 | Pending: organizer creates event test |
| AC-6 | Pending: member role authorization test |
| AC-7 | Pending: attendee privacy test |
| AC-8 | Pending: account-linking test |
| AC-9 | Pending: AI fallback test |
| AC-10 | Pending: MCP and REST parity test |
| AC-11 | Pending: unauthenticated redirect / 401 test |
| AC-12 | Pending: seeded sign-in and list test |
| AC-13 | Pending: database deletion refresh test |
| AC-14 | Pending: wrong password test |
| AC-15 | Pending: upcoming-only filter test |

## Spec vs result

- **Passed:** Slice 1 implementation and automated checks passed for the tested sign-in and events-list functionality.
- **Missed or reinterpreted:** No known failures in the tested Slice 1 behavior.
- **Changed after checking:** Clarified that the events list must load its records directly from SQLite rather than from hardcoded browser data. This is verified by the database-backed list test.
- **Remaining scope:** Google sign-in, event registration, organizer management, and AI summaries are planned for later slices.