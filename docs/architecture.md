# Architecture

## Request lifecycle

1. A React page calls an Axios function in `client/src/services/api.js`.
2. Vite serves the page and the browser sends a request to `/api`.
3. Express applies Helmet, CORS, JSON parsing, and cookies.
4. A route applies authentication and role middleware.
5. Zod validates request data where required.
6. A thin controller calls a service.
7. The service updates Mongoose models and, for vulnerability changes, creates an Activity.
8. MongoDB returns the result and the Express JSON response reaches React.

## Backend structure

- `src/models`: Mongoose schemas
- `src/routes`: endpoint definitions
- `src/middleware`: authentication, role, ObjectId, and error handling
- `src/controllers`: thin HTTP request/response functions
- `src/services`: business logic and database operations
- `src/validation`: Zod request schemas
- `src/utils`: shared HTTP error and validation helpers

## Collections

`Users` stores credentials and roles. `Vulnerabilities` stores findings and references `Users` as creator and assignee. `Activities` references both a user and vulnerability.

## Dashboard aggregation

The dashboard service uses MongoDB aggregation for summary counts, severity/status groups, and 30-day discovery trends. Recent findings and the current user's tasks are queried with Mongoose.

