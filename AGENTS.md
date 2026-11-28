# Instructions for the agent

Read this file at the start of every session. Follow `SPEC.md` as the source of truth for scope, non-goals, and acceptance criteria. Ask before making changes covered by the approval list below.

## Project

Campus Connect is a Club Events web application for university students and club organizers. Members sign in to browse upcoming events and register for available places; organizers manage club events and can request an editable AI summary.

Exercise 2 implements only Slice 1: password sign-in and a database-backed upcoming-events list.

## Commands

Run commands from the repository root in PowerShell or another terminal.

- Install: `npm install`
- Run: `npm start`
- Test: `node checks/ex2.mjs`
- Coverage: `npm run test:coverage` (add this script when application tests are implemented)
- MCP server: `npm run --silent mcp`

The application `start` and `test:coverage` scripts must be added when Slice 1 is implemented; they are not yet available in the starter template. The Exercise 2 structure check is already runnable.

To verify the Exercise 1 MCP implementation directly on Windows, use `node mcp-server/check.mjs -- node mcp-server/server.js`.

## Conventions

- Use Node.js and Express for REST endpoints, SQLite during local development, and plain HTML, CSS, and JavaScript for the browser UI.
- Keep HTTP handlers in `src/routes/`, business rules and authorization in `src/services/`, and SQL/database operations in `src/data/`.
- Add schema changes as numbered files in `migrations/`; do not rewrite migrations that have already run.
- Name tests after the acceptance-criterion IDs in `SPEC.md` (for example, `AC-12`). Do not silently expand Slice 1 into later features.
- Use environment variables for API keys and OAuth/session secrets. `.env.example` contains placeholders, never real values.

## Layers

Both request paths must enforce the same rules:

- HTTP route handler → service → data access → database.
- MCP tool → the same service → data access → database.

Routes translate HTTP requests and service results into HTTP responses. Services validate inputs, enforce capacity and user permissions, and hold business rules.

Only the data layer accesses the database. Never put SQL directly inside an MCP tool.

## The model feature

- The planned provider is Gemini 3 Flash, accessed only through the server-side event-summary service (`src/services/aiSummary.js` once implemented).
- Read the API key from `GEMINI_API_KEY`; never commit or print it.
- Set a timeout and handle missing credentials, rate limits, provider errors, and incorrect output with a manual-editing fallback.
- The organizer must review and explicitly save suggestions; model output must not be published automatically.
- Tests must use a fake model client and must not make live provider calls.

## The MCP server

- The existing Exercise 1 MCP server lives in `mcp-server/` and currently works with lecture data.
- For the course project, replace its lecture-oriented tools with the project-data tools specified in `SPEC.md` as those services are built.
- MCP tools must call the same services as the REST API and use the authenticated user's identity and role.
- Before changing the MCP tool list, update `SPEC.md` and ask for approval.

## Tests and coverage

- Every acceptance criterion has a unique `AC-` ID; add a test with that ID in its title when its feature is built.
- Test permission checks, sign-in failures, database-backed list behavior, and service rules.
- Target 100% service-layer coverage and at least 80% overall coverage once the application test suite exists.
- Never weaken a test or reduce a coverage threshold just to make checks pass.

## Always ask before

- deleting files or folders
- editing a migration that has already run
- installing or removing dependencies
- pushing, tagging or changing CI
- anything that touches secrets or `.env`
- changing an authentication or authorization rule
- adding, renaming or removing an MCP tool
- changing a coverage threshold
- sending user data to a third-party model

## Never

- commit passwords, API keys, session secrets, or OAuth client secrets
- change or delete tests merely to force a passing result
- disable CI checks or lower coverage requirements to hide failures
- let MCP tools bypass services or query the database directly
- log user data, private prompts, or access tokens