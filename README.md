# PatchTrack

PatchTrack is a small vulnerability management and remediation tracker for security analysts, developers, and team leads. It replaces spreadsheet-style tracking with findings, assignments, status updates, team visibility, dashboard metrics, and an audit trail.

## Features

- Cookie-authenticated registration, login, logout, and account lookup
- Admin, Analyst, and Developer roles with server-side authorization
- Vulnerability CRUD, assignment, status updates, filtering, search, sorting, and pagination
- CVSS, CWE, CVE, discovery date, deadline, notes, and severity data
- Database aggregation dashboard with totals and discovery trends
- Team member counts and activity history
- Responsive React interface with loading, empty, error, and success states

## Tech

- React 18 and Vite
- React Router
- Tailwind CSS
- Axios
- Lucide React
- Recharts
- Node.js and Express
- Mongoose and MongoDB Community Server
- JWT in HTTP-only cookies, bcrypt
- Zod, Helmet, CORS allowlist, and express-rate-limit
- Vitest, React Testing Library, and Supertest

## Architecture

```text
React pages -> Auth/API services -> Express routes
-> middleware -> thin controllers -> services -> Mongoose
-> MongoDB
```

Auth uses a signed JWT stored in an HTTP-only cookie. Protected Express routes load the current user and enforce role and assignment rules. Services contain business logic and activity recording. MongoDB stores Users, Vulnerabilities, and Activities.

See `docs/architecture.md` and `docs/api-documentation.md`.

## Folder structure

```text
client/src/components
client/src/context
client/src/pages
client/src/services
client/src/test
server/src/config
server/src/controllers
server/src/middleware
server/src/models
server/src/routes
server/src/services
server/src/utils
server/src/validation
server/tests
docs/
screenshots/
```

## Database overview

- `Users`: name, email, password hash, role
- `Vulnerabilities`: finding details, assignee reference, creator reference, status, timestamps
- `Activities`: user reference, vulnerability reference, action, details, timestamp
- Indexes cover severity/status/assignee, text search fields, creation time, deadline, and activity time

## Security

- Passwords use bcrypt
- JWT is signed and stored in an HTTP-only cookie
- Login is rate limited
- CORS allows only `CLIENT_ORIGIN`
- Express uses Helmet
- Zod validates request bodies
- ObjectIds are validated before database lookup
- Admin/Analyst create, delete, and reassign findings
- Developers cannot change findings unless assigned to them
- Self-registration as Admin is rejected

Limitations: this is a scoped assessment application, not an enterprise security platform. CSRF defenses, MFA, organization tenancy, password reset, audit export, and a threat-modeled production deployment are not implemented.

## Setup

Prerequisites: Node.js 18+, npm, and MongoDB Community Server or MongoDB Atlas.

```powershell
npm --prefix server install
npm --prefix client install
Copy-Item .env.example server/.env
```

Set `MONGO_URI`, `TEST_MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_ORIGIN` in `server/.env`.

## Run

```powershell
npm --prefix server run dev
npm --prefix client run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

## Tests

```powershell
npm --prefix server test
npm --prefix client test
npm --prefix client run build
```

Real verification on 2026-12-18:

- Backend: 1 test file passed, 9 tests passed (isolated `TEST_MONGO_URI` database)
- Frontend: 4 test files passed, 7 tests passed
- Client build: succeeded
- Server health: returned HTTP 200
- MongoDB integration: register, login, `/me`, Admin restriction, CRUD, status, activity, dashboard, and persistence after restart passed

## Screenshots

Captured locally on 2026-12-19 with seeded sample findings:

### Sign In
![PatchTrack Sign In](screenshots/login.png)

### Dashboard
![PatchTrack Dashboard](screenshots/dashboard.png)

### Vulnerabilities (sorted by severity)
![PatchTrack Vulnerabilities](screenshots/vulnerabilities.png)

### Vulnerability Detail & Activity
![PatchTrack Vulnerability Detail](screenshots/vulnerability-detail.png)

### Team
![PatchTrack Team](screenshots/team.png)

### Activity History
![PatchTrack Activity](screenshots/activity.png)

## Future work

- Browser automation tests (e.g. end-to-end Playwright suite)
- Password reset, MFA, and richer account settings
- Team role management UI (Admin promoting/updating roles)
- Server-side CSV export
- Aggregation-based severity sorting for large collections

## AI development experience

See `docs/CODE0_USAGE.md` for the genuine AI-assisted activities performed during this build.

