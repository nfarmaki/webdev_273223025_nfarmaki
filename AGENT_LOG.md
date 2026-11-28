# Agent Log — Exercise 1

## Session 1 — Gemini CLI troubleshooting

**Date:** 2026-11-17

**Goal:** Connect Gemini CLI to the local MCP server.

**Actions:** Installed Gemini CLI, configured API-key authentication, and tested model availability.

**Problems:** Google sign-in was rejected, one model returned a 404 error, and another returned 503 errors due to high demand.

**Changes made:** Switched to API-key authentication and selected `gemini-3-flash-preview`.

**Result:** Gemini CLI became usable.

## Session 2 — First tool description test

**Date:** 2026-11-17

**Goal:** Test the MCP server with a detailed tool description.

**Prompt:** What does lecture 7 cover?

**Checkpoints:** Confirmed the MCP server was ready, observed a successful tool call, checked the response, and used `/stats`.

**Result:** Gemini returned the correct lecture details with one successful tool call.

**Usage:** 23,798 input tokens and 53 output tokens for the main model.

## Session 3 — Second tool description test

**Date:** 2026-11-17

**Goal:** Determine whether changing the tool description affects tool selection.

**Changes made:** Replaced the detailed `find_lecture` description with "Look up information from the course."

**Prompt:** What does lecture 7 cover?

**Checkpoints:** Repeated the same question, verified the answer, and recorded `/stats`.

**Result:** Gemini again returned the correct answer with one successful tool call.

**Usage:** 23,798 input tokens and 63 output tokens.

**Conclusion:** Both descriptions worked in these tests, although the detailed description more clearly communicates when the tool should be used.
### Exercise 3 — Plan review

Goal: Implement event registration and cancellation for Campus Connect.

Autonomy: Gemini may work on one approved implementation step at a time. I review changes and test results before each commit.

Changed in review:
- Changed cancellation to use a registration ID so ownership can be checked.
- Added the AI summary feature, with timeout and fallback.
- Added four project MCP tools using the same service functions as REST.
- Required tests for failure cases and authentication.
- Identified that AC-8 requires real account linking, not a stub.

Checkpoints: Review the migration, service, API, tests and UI separately. Do not modify old migrations or secrets without approval.