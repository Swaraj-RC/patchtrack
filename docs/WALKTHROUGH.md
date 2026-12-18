# PatchTrack walkthrough

## Big picture

Creating a vulnerability starts in `client/src/pages/VulnerabilityForm.jsx`. The form validates required fields and sends `POST /api/vulnerabilities` through `client/src/services/api.js`. `axios` includes cookies, so the JWT cookie is sent automatically.

`server/src/routes/vulnerabilityRoutes.js` first runs `requireAuth`, then role middleware and Zod validation. `vulnerabilityController.create` passes the body and user to `vulnerabilityService.createVulnerability`. The service writes a document to MongoDB, sets `createdBy`, and calls `logActivity` to write a creation record. Express returns JSON. The form reads `_id` and navigates to the detail route.

## Short real code excerpts

### Middleware chain

```js
router.use(requireAuth);
router.post("/", requireRole("Admin", "Analyst"),
  validate(createVulnerabilitySchema), controller.create);
```

Line-by-line: `router.use(requireAuth)` authenticates every vulnerability route. `requireRole("Admin", "Analyst")` allows only those roles to create. `validate(...)` checks Zod data before the controller runs.

### Auth cookie and JWT

```js
res.cookie("token", token, {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production"
});
```

Line-by-line: `httpOnly` prevents JavaScript from reading the JWT cookie. `sameSite` limits cross-site sending. `secure` adds HTTPS-only behavior in production.

### Zod validation

```js
export const updateVulnerabilitySchema = z.object(base).partial().refine(
  (value) => !value.discoveryDate || !value.remediationDeadline ||
    value.remediationDeadline >= value.discoveryDate
);
```

Line-by-line: `.partial()` makes update fields optional. The refinement compares discovery and deadline only when both values are present.

### Vulnerability service

```js
if (normalized.assignee) {
  await logActivity({
    userId: user.id,
    vulnerabilityId: item.id,
    action: "assigned",
    details: { from: null, to: String(normalized.assignee) }
  });
}
```

Line-by-line: after creation, this writes an assignment Activity only when an assignee is set. The details contain ID strings, not populated Mongoose objects.

### Aggregation pipeline

```js
Vulnerability.aggregate([
  { $match: { status: { $ne: "Resolved" },
      remediationDeadline: { $lt: now } } },
  { $count: "count" }
])
```

Line-by-line: `$match` selects unresolved findings past their deadline. `$count` returns the number into `count`; `now` is a real server-side Date.

### AuthContext

```js
useEffect(() => {
  api.get("/auth/me")
    .then((response) => setUser(response.data.data.user))
    .catch(() => setUser(null))
    .finally(() => setLoading(false));
}, []);
```

Line-by-line: on mount, React asks `/me` who is logged in. It sets the user on success, clears it on failure, and stops the loading state.

### ProtectedRoute

```js
if (loading) return <div className="page-state">Loading account...</div>;
if (!user) return <Navigate to="/login" replace />;
return <Outlet />;
```

Line-by-line: this waits for auth initialization, redirects unauthenticated users, and renders child routes only for the loaded user.

## File-by-file tour

### Root

- `README.md`: setup, behavior, architecture, testing, limitations, and AI activity summary.
- `.gitignore`: excludes environment files, dependencies, build output, and coverage.
- `.env.example`: documents required local environment keys without containing a real secret.

### Client entry and configuration

- `client/src/main.jsx`: mounts React, `BrowserRouter`, and `AuthProvider`.
- `client/src/App.jsx`: declares public and protected routes.
- `client/src/styles.css`: restrained color system and responsive layout.
- `client/vite.config.js`: Vite React plugin and jsdom Vitest setup.
- `client/tailwind.config.js` and `postcss.config.js`: Tailwind build configuration.
- `client/index.html`: HTML mount point.
- `client/package.json`: fixed client dependencies and scripts.

### Client components and context

- `client/src/services/api.js`: Axios instance with `/api` and credentials.
- `client/src/context/AuthContext.jsx`: loads `/me`, stores the current user, and exposes login/register/logout.
- `client/src/components/ProtectedRoute.jsx`: waits for auth loading, redirects unauthenticated users, and renders an outlet.
- `client/src/components/Layout.jsx`: sidebar, top bar, logout, and nested route outlet.
- `client/src/components/StatCard.jsx`: simple numeric dashboard card.
- `client/src/components/StatusBadge.jsx`: status presentation only.

### Client pages

- `Login.jsx` / `Register.jsx`: form validation and auth API calls.
- `Dashboard.jsx`: loads aggregation data and renders stats, chart, tasks, and recent findings.
- `Vulnerabilities.jsx`: query, filter, paginate, and link findings.
- `VulnerabilityForm.jsx`: create/edit form and frontend validation.
- `VulnerabilityDetail.jsx`: detail fields, status update, delete, and activity.
- `Team.jsx`: team counts.
- `Activity.jsx`: global activity list.
- `Settings.jsx`: session explanation.
- `Profile.jsx`: current account details.

### Client tests

- `src/test/setup.js`: loads jest-dom matchers.
- `Login.test.jsx`: checks login form validation.
- `Vulnerabilities.test.jsx`: checks filter rendering and empty state.

### Server entry and configuration

- `server/src/server.js`: loads environment values, connects MongoDB, and starts Express.
- `server/src/config/db.js`: central Mongoose connection.
- `server/src/app.js`: creates middleware and route chain.
- `server/package.json`: server dependencies and scripts.

### Models

- `User.js`: name, unique email, selected-out password hash, and role.
- `Vulnerability.js`: finding fields, User references, enum values, and indexes.
- `Activity.js`: User/Vulnerability references, action, details, and time indexes.

### Routes

- `authRoutes.js`: register, login, logout, `/me`.
- `vulnerabilityRoutes.js`: vulnerability CRUD/status/activity routes.
- `dashboardRoutes.js`: stats/severity/trends.
- `teamRoutes.js`: team list/member routes.
- `activityRoutes.js`: global activity route.
- `routes/index.js`: mounts route groups.

### Middleware and utilities

- `middleware/auth.js`: verifies the cookie JWT and role.
- `validateObjectId.js`: rejects malformed IDs with 400.
- `notFound.js`: consistent route-not-found response.
- `errorHandler.js`: consistent Zod/CastError/server errors without internals.
- `utils/validate.js`: Zod request wrapper.
- `utils/httpError.js`: creates an error with HTTP status and code.

### Controllers and services

- `authController.js` / `authService.js`: registration, login, cookie, `/me`.
- `vulnerabilityController.js` / `vulnerabilityService.js`: CRUD, filtering, role checks, status, activity.
- `dashboardController.js` / `dashboardService.js`: aggregation and assigned task data.
- `teamController.js` / `teamService.js`: team members and counts.
- `activityController.js` / `activityService.js`: activity reads and writes.

### Validation and tests

- `validation/authSchemas.js`: registration/login validation.
- `validation/vulnerabilitySchemas.js`: finding and status validation.
- `tests/foundation.test.js`: health, auth protection, role restriction, and validation examples.

## Concepts tied to this code

**JWT and HTTP-only cookies:** `authService.js` signs `{sub, role}` and `authController.js` stores it in an HTTP-only cookie. JavaScript cannot read the cookie. `requireAuth` verifies it and loads the User.

**bcrypt:** `authService.js` hashes password input before storage and compares it during login.

**Authentication vs authorization:** authentication verifies identity in `requireAuth`; authorization checks role or assignment in `requireRole` and `patchStatus`.

**Middleware chain:** route middleware runs in order: authentication, role, ObjectId, Zod, controller. This keeps HTTP concerns separate from database services.

**Mongoose refs and indexes:** `assignee`, `createdBy`, and activity references use ObjectIds. Indexes support filters and sort fields.

**Aggregation:** `dashboardService.js` uses `$match`, `$group`, `$facet`, `$count`, `$dateToString`, and sorting to derive dashboard values from MongoDB.

**Pagination and filtering:** `listVulnerabilities` builds a filter, sort, skip, limit, and count in one service call.

**React Context and hooks:** `AuthContext` keeps account state; `useAuth` exposes it. `useEffect` loads API data after render.

**Protected routes:** `ProtectedRoute` checks auth loading and redirects to login.

**Validation:** Zod validates backend JSON. React also validates to give immediate form feedback.

**Error handling:** `httpError` carries status/code. `errorHandler` sends consistent JSON and hides internal server details.

**Testing:** Vitest runs Supertest in the server and jsdom/RTL in the client.

## End-to-end traces

### Login

1. `Login.jsx` calls `login`.
2. `AuthContext.login` posts credentials.
3. `authRoutes` applies the login limiter and Zod.
4. `authController.login` calls `loginUser`.
5. `authService.loginUser` loads the password hash, compares bcrypt, and signs JWT.
6. The controller sets the cookie and React navigates to dashboard.

### Create finding

1. `VulnerabilityForm.jsx` validates and posts.
2. Auth and Admin/Analyst middleware run.
3. Zod validates.
4. `createVulnerability` writes and logs activity.
5. React navigates to detail.

### Change status

1. `VulnerabilityDetail.jsx` submits status and notes.
2. `patchStatus` allows Admin/Analyst or assigned Developer.
3. It saves status/notes and creates a resolved or status-changed Activity.
4. React reloads detail and activity.

### Dashboard

1. `Dashboard.jsx` calls `/dashboard/stats`.
2. `dashboardService` runs Mongo aggregates and user-specific queries.
3. React renders returned values and chart data.

## Interviewer change exercises

- Add a finding field: change `Vulnerability.js`, Zod schemas, form/service/controller, detail page, and walkthrough.
- Add a role: update role enums in `User.js` and auth Zod, middleware checks, route `requireRole`, UI role handling, and tests.
- Add a filter: add query parsing in `vulnerabilityService.js`, route already passes query, and add form control in `Vulnerabilities.jsx`.
- Add an activity action: call `logActivity` from the relevant service and render details in activity pages.
- Change dashboard metric: edit aggregate in `dashboardService.js` and `Dashboard.jsx`.

## Glossary

- **Vulnerability:** a security finding tracked through remediation.
- **Finding:** a vulnerability record.
- **Assignee:** User responsible for remediation.
- **Activity:** immutable-style audit event describing a change.
- **JWT:** signed token identifying the logged-in user.
- **HTTP-only cookie:** browser cookie not readable through JavaScript.
- **Middleware:** Express function that runs before or around a route.
- **Aggregation:** MongoDB pipeline that transforms multiple documents.
- **ObjectId:** MongoDB document identifier.
- **Zod:** runtime request-data validation library.
