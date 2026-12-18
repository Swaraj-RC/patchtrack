# AI-assisted development activities

## 1. Initial inspection and implementation plan

**Stage:** Planning

**Actual prompt:** “Build PatchTrack as a MERN app; use the fixed stack, scope, API, UI, testing, and documentation requirements.”

**What the AI produced:** A work breakdown covering foundation, backend, frontend, integration, testing, documentation, and the implementation constraints.

**What I verified:** Blank — I will verify repository state and the final task evidence.

**Modifications:** I chose to inspect the empty `main` branch and preserve the initial commit, then implement directly in the workspace.

**Outcome:** A phased plan was approved and used to track implementation.

## 2. Backend foundation and API implementation

**Stage:** Backend

**Actual prompt:** “Implement models, auth, authorization, vulnerabilities, dashboard, team, activity, validation, and thin controllers.”

**What the AI produced:** Mongoose models, Zod schemas, auth middleware, services/controllers/routes, and a Supertest foundation suite.

**What I verified:** Blank — I will run and review the backend tests and API behavior.

**Modifications:** I adjusted route validation and standardized JSON responses after reading the generated code.

**Outcome:** Backend foundation passed the initial Supertest suite.

## 3. React application build

**Stage:** Frontend

**Actual prompt:** “Build the responsive React layout and API-connected auth, dashboard, vulnerability, team, activity, settings, and profile screens.”

**What the AI produced:** React Context, protected routing, API service, pages, components, Tailwind-compatible styles, and RTL tests.

**What I verified:** Blank — I will inspect the rendered UI and test browser behavior.

**Modifications:** I retained the restrained security SaaS styling and added explicit loading and error states.

**Outcome:** Frontend tests passed and the Vite production build succeeded.

## 4. MongoDB integration and verification

**Stage:** Integration

**Actual prompt:** “Continue integration verification now that MongoDB Community Server is running.”

**What the AI produced:** A live API verification sequence for health, auth, role restriction, CRUD, status/activity logging, dashboard aggregation, deletion, server restart, and persisted reads.

**What I verified:** Blank — I will independently repeat or inspect the API workflow.

**Modifications:** A local server `.env` was used and MongoDB was queried through the running Windows service.

**Outcome:** The live workflow passed and the server test suites/build passed.

## 5. Focused polish, test, and docs pass

**Stage:** Backend, frontend, testing, and documentation

**Actual prompt:** “Fix the exact verified backend and frontend gaps, add isolated MongoDB Supertest and RTL tests, and clean the docs.”

**What the AI produced:** Backend sorting/activity fixes, update validation and cookie cleanup, dashboard/list/detail/settings UI changes, isolated test suites, and documentation updates.

**What I verified:** Blank — I will review the final test outputs, diff, and documentation against the real files.

**Modifications:** The test suites use direct form submission where native HTML validation would otherwise block jsdom; test cleanup was added so rendered components do not leak between tests.

**Outcome:** Final execution passed: server tests 9/9, frontend tests 7/7 across 4 files, and the Vite production build succeeded.

