# Project progress

## Done

- Initialized project structure in the empty `main` repository
- Added server and client manifests and environment example
- Added Express health route and centralized error handling
- Added User, Vulnerability, and Activity Mongoose models
- Added JWT cookie auth, bcrypt, login rate limiting, and role middleware
- Added Zod validation and ObjectId validation
- Added vulnerability CRUD/status routes and activity logging
- Added Mongo aggregation dashboard, team, and activity services
- Added protected React routes and API-connected pages
- Added initial backend and frontend tests
- Verified live MongoDB auth and vulnerability workflows
- Verified finding persistence after server restart
- Added a Vite `/api` development proxy to the Express port

## In progress

- None

## Remaining

- Fill in personal `What I verified` entries in `docs/CODE0_USAGE.md`
- Confirm standalone CodeZero IDE vs `frigga.code0` VS Code extension with Frigga Cloud Labs

## Known limitations

- Backend Supertest coverage uses an isolated `TEST_MONGO_URI` test database
- `sort=severity` ranks matching records in memory after fetching (acceptable for small datasets; aggregation `$switch` would scale better)
- Vite reports a bundle-size warning from the Recharts dependency graph
- No `favicon.ico` is served (browser logs a harmless 404 for `/favicon.ico`)
- Settings is intentionally a simple session/API-health page

## Real test results

| Check | Result |
|---|---|
| `npm --prefix server test` | 1 file passed, 9 tests passed |
| `npm --prefix client test` | 4 files passed, 7 tests passed |
| `npm --prefix client run build` | succeeded |
| Backend `/api/health` | HTTP 200 |
| Client dev server | HTTP 200 at port 5173 |
| Vite `/api` proxy | forwarded `/api/health` successfully |
| Live auth/CRUD/status/activity/dashboard flow | passed |
| Persistence after server restart | passed |
| Headless Chrome UI & console check | 0 JS console errors; severity sort verified (`Critical → High → Medium → Low`); Settings showed `API reachable`; mobile `390x844` had zero horizontal overflow |
| Screenshots captured | 6 PNGs saved in `screenshots/` |

## Decisions

- Kept all implementation in JavaScript/JSX because TypeScript was prohibited
- Used HTTP-only cookie JWT because the fixed auth requirement did not specify local storage
- Used Zod for request validation
- Used one dashboard stats endpoint with repeated aggregation endpoints for clear UI/API organization
- Did not add Docker, Redis, Redux, Firebase, or Supabase

