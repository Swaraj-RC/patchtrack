# AI-assisted development activities

## 1. Initial inspection and implementation plan

**Stage:** Planning

**Actual prompt:** “Build PatchTrack as a MERN app; use the fixed stack, scope, API, UI, testing, and documentation requirements.”

**What the AI produced:** A work breakdown covering foundation, backend, frontend, integration, testing, documentation, and the implementation constraints.

**What I verified:** Checked the approved plan against the brief: fixed MERN stack only, required endpoints, server-side role enforcement, dashboard aggregation, activity logging, and docs set. Both `package.json` files contain no disallowed dependencies (no TypeScript, Redux, Docker, Redis, or Firebase), `.env.example` holds placeholder example values only (no real secrets), and `.gitignore` excludes `.env` files. *(Owner note: confirm `client/src/hooks` and `client/src/utils` were omitted intentionally.)*

**Modifications:** I chose to inspect the empty `main` branch and preserve the initial commit, then implement directly in the workspace.

**Outcome:** A phased plan was approved and used to track implementation.

## 2. Backend foundation and API implementation

**Stage:** Backend

**Actual prompt:** “Implement models, auth, authorization, vulnerabilities, dashboard, team, activity, validation, and thin controllers.”

**What the AI produced:** Mongoose models, Zod schemas, auth middleware, services/controllers/routes, and a Supertest foundation suite.

**What I verified:** Reviewed `server/src/middleware/auth.js`, route guards, and Zod schemas: JWT is read from the HttpOnly cookie and verified on protected routes; self-registration rejects `role: "Admin"` with HTTP `400` (in both `authSchemas.js` and `authService.js`); Developers are blocked from create/delete/reassign and from `PATCH` on unassigned findings (`403`); Zod validates CVSS `0–10` and CVE/CWE formats. `npm --prefix server test` passed (`9/9` against `TEST_MONGO_URI`). Compared equivalents to prior `secure-docs-api` work (cookie-based single JWT vs rotating refresh tokens; service-level activity logs vs append-only audit log).

**Modifications:** I adjusted route validation and standardized JSON responses after reading the generated code.

**Outcome:** Backend foundation passed the initial Supertest suite.

## 3. React application build

**Stage:** Frontend

**Actual prompt:** “Build the responsive React layout and API-connected auth, dashboard, vulnerability, team, activity, settings, and profile screens.”

**What the AI produced:** React Context, protected routing, API service, pages, components, Tailwind-compatible styles, and RTL tests.

**What I verified:** Ran `npm --prefix client test` (`4` files, `7/7` passed) and `npm --prefix client run build` (succeeded; Recharts bundle-size warning only). Headless Chrome verification against the running app confirmed `0` JS console errors, `Dashboard` renders `By severity`, `By status`, `My overdue`, and the 30-day bar chart, `Vulnerabilities` sorts `Critical → High → Medium → Low`, `Settings` shows `API reachable`, and mobile `390×844` has zero horizontal overflow. All 6 PNG screenshots were saved in `screenshots/`.

**Modifications:** I retained the restrained security SaaS styling and added explicit loading and error states.

**Outcome:** Frontend tests passed and the Vite production build succeeded.

## 4. MongoDB integration and verification

**Stage:** Integration

**Actual prompt:** “Continue integration verification now that MongoDB Community Server is running.”

**What the AI produced:** A live API verification sequence for health, auth, role restriction, CRUD, status/activity logging, dashboard aggregation, deletion, server restart, and persisted reads.

**What I verified:** With local MongoDB running on `127.0.0.1:27017` (`patchtrack` for dev, `patchtrack_test` guarded in `server/tests/foundation.test.js`), `GET /api/health` returned `200`, and live API checks passed auth, CRUD, status/activity logging, dashboard aggregation, and persistence across server restart. CORS uses `process.env.CLIENT_ORIGIN` (single origin string) and login uses `express-rate-limit`. No `.env` files or secrets are tracked in git.

**Modifications:** A local server `.env` was used and MongoDB was queried through the running Windows service.

**Outcome:** The live workflow passed and the server test suites/build passed.

## 5. Focused polish, test, and docs pass

**Stage:** Backend, frontend, testing, and documentation

**Actual prompt:** “Fix the exact verified backend and frontend gaps, add isolated MongoDB Supertest and RTL tests, and clean the docs.”

**What the AI produced:** Backend sorting/activity fixes, update validation and cookie cleanup, dashboard/list/detail/settings UI changes, isolated test suites, and documentation updates.

**What I verified:** Verified the final polish diff: `npm --prefix server test` (`9/9`), `npm --prefix client test` (`4` files, `7/7`), and `npm --prefix client run build` all passed; `sort=severity` in `server/src/services/vulnerabilityService.js` ranks `Critical → High → Medium → Low`; activity details store assignee ID strings (not populated objects); `updateVulnerabilitySchema` checks deadline order when both dates are present; `authController.logout` matches `secure` with `setTokenCookie`; and `README.md` / `docs/PROJECT_PROGRESS.md` match the real test and screenshot counts.

**Modifications:** The test suites use direct form submission where native HTML validation would otherwise block jsdom; test cleanup was added so rendered components do not leak between tests.

**Outcome:** Final execution passed: server tests 9/9, frontend tests 7/7 across 4 files, and the Vite production build succeeded.

