# Exercise 3 — Registration service (Step 2)

Copy the `src/` and `tests/` folders from this ZIP into your existing Campus Connect project, merging folders. The ZIP contains only three new files and does not overwrite the existing app, migration, or Exercise 1 MCP server.

Prerequisites:
- `migrations/001_initial.sql` creates users, events, clubs, and registrations.
- `migrations/002_registration_constraints.sql` creates `enforce_event_capacity`.
- `src/data/db.js` executes both migrations in order.

In PowerShell in the project root:

```powershell
npm.cmd pkg set "scripts.test=node --test"
npm.cmd test
node checks/ex3.mjs
```

The new `tests/registration.test.js` contains eight tests. Along with the five existing Slice 1 tests, you should see 13 passing tests if no other test files have been added. The university Exercise 3 checker is expected to have more failures until REST, AI, MCP and Git requirements are implemented.

This is the service/data step only. Do not claim AC-21's HTTP requirement passed until you write an API test verifying an unauthenticated POST receives 401.

Review before committing:

```powershell
git status
git add src/data/registrations.js src/services/registration.js tests/registration.test.js package.json
git diff --staged
git commit -m "Implement transactional event registration service and tests"
```

Before `git add`, verify no secrets or generated database files are staged.
