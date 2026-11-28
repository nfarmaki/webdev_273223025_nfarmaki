# Campus Connect — Exercise 2 Slice 1 setup (Windows)

This package contains only the *new* website files. Extract them into your existing `webdev-course-template-main` project root. They will not replace `SPEC.md`, `AGENTS.md`, `mcp-server/`, or `checks/`.

## Install and configure

In PowerShell from the project root, run these **one at a time**:

```powershell
npm install express express-session bcryptjs
npm pkg set 'scripts.start=node src/server.js'
npm pkg set 'scripts.test=node --test tests/slice1.test.js'
```

These use the existing `package.json` and preserve the Exercise 1 `mcp` script.

Run:

```powershell
npm start
```

Open http://localhost:3000/login

Demo login (LOCAL DEVELOPMENT ONLY):
- Email: student@example.com
- Password: Campus123!

Open another PowerShell terminal to run:

```powershell
npm test
node checks/ex2.mjs
```

Check anonymous requests:

```powershell
curl.exe -i http://localhost:3000/events
curl.exe -i http://localhost:3000/api/events
```

Expected results: `/events` redirects to `/login` (302); `/api/events` responds with 401.

## Database verification

The database is generated at `data/campus-connect.db`. With the app stopped, inspect it using:

```powershell
node -e "const {db}=require('./src/data/db'); console.log(db.prepare('SELECT id,title,starts_at FROM events').all())"
```

To demonstrate that events come from SQLite, with the app running in another terminal, execute:

```powershell
node -e "const {db}=require('./src/data/db'); db.prepare('DELETE FROM events WHERE title = ?').run('Campus Photo Walk'); db.close()"
```

Refresh `/events`, and the card will disappear. **To restore demo data**, stop the app and delete only `data/campus-connect.db` (and its SQLite auxiliary files if present), then restart `npm start`. This resets the locally generated demo database; it is not for production.

## Prevent secrets and local data from entering Git

Make sure your existing `.gitignore` contains these lines:

```gitignore
node_modules/
.env
data/*.db
data/*.db-*
```

## Scope

This is only Slice 1 (AC-11 through AC-15): local password login, database-backed events list, and authorization on the list. Registrations, provider login, AI summary, event editor and project-data MCP tools are outside this slice.

`AGENTS.md` mentions `npm run test:coverage` as a future command. It is not yet needed for the Exercise 2 Slice 1 tests.
