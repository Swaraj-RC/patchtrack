# Interview preparation

Answers below describe the implementation that was actually written.

1. **What is PatchTrack?** It is a small MERN vulnerability-management and remediation tracker.
2. **Why MongoDB?** Findings, users, and audit events are document-oriented records with references and aggregation support.
3. **Why Express?** It provides a simple route and middleware chain for the Node API.
4. **Why React/Vite?** React renders interactive pages and Vite provides the requested development/build tool.
5. **Why no TypeScript?** The assessment explicitly prohibited it.
6. **Where is the React entry point?** `client/src/main.jsx`.
7. **How are routes protected?** `ProtectedRoute.jsx` checks `AuthContext.loading` and `user`, then redirects to `/login`.
8. **Where is auth state stored?** `AuthContext.jsx` stores it in React state and refreshes `/me` on page load.
9. **Why HTTP-only cookies?** JavaScript cannot read the cookie, while the browser sends it with credentialed requests.
10. **Where is the JWT created?** `server/src/services/authService.js`.
11. **Where is it verified?** `server/src/middleware/auth.js`.
12. **How are passwords stored?** bcrypt hashes are stored in `passwordHash`; the field is excluded by default.
13. **Why select false/excluded password hash?** It reduces accidental password-hash exposure in normal queries.
14. **What prevents Admin self-registration?** Zod rejects it and `registerUser` repeats the check in the service.
15. **What are the roles?** Admin, Analyst, and Developer.
16. **Who creates findings?** Admin and Analyst, enforced on `POST`.
17. **Who deletes findings?** Admin and Analyst.
18. **Who can reassign?** The update route allows Admin and Analyst.
19. **What can a Developer do?** View findings and update status/notes only on assigned findings.
20. **Where is status authorization enforced?** `patchStatus` in `vulnerabilityService.js`.
21. **What happens if a Developer updates another finding?** The service returns 403.
22. **How are ObjectIds validated?** `validateObjectId` and team routes check Mongoose validity and return 400.
23. **Why Zod?** It validates and transforms request JSON before controllers/services process it.
24. **How are validation errors returned?** The validate helper or error handler returns HTTP 400 JSON.
25. **Why thin controllers?** Controllers handle HTTP and call services, keeping business logic reusable and readable.
26. **Where is filtering implemented?** `listVulnerabilities` builds the Mongoose filter.
27. **How does search work?** A text query uses MongoDB text fields indexed in `Vulnerability.js`.
28. **How does pagination work?** The service calculates page/limit, skips records, limits results, and counts totals.
29. **What fields form a finding?** The fields declared in `Vulnerability.js`, including severity, CVSS, references, deadline, and status.
30. **How is assignment stored?** `assignee` is a Mongoose ObjectId reference to `User`.
31. **How is activity creation linked?** Activity stores user and vulnerability ObjectId references.
32. **What activity actions exist?** Created, edited, status_changed, resolved, and possible custom details through the service.
33. **How is resolution logged?** `patchStatus` uses action `resolved` when status becomes Resolved.
34. **Where are dashboard stats from?** MongoDB aggregation in `dashboardService.js`, not hardcoded frontend values.
35. **What is `$facet` used for?** It calculates several summary count groups in one aggregation.
36. **How are recent findings loaded?** A Mongoose query sorts createdAt descending and limits to five.
37. **How are team counts derived?** MongoDB groups findings by assignee and counts assigned/resolved.
38. **Why is login rate limited?** It reduces repeated credential attempts.
39. **Why Helmet?** It adds common HTTP response security headers.
40. **Why CORS allowlist?** `CLIENT_ORIGIN` restricts browser origins allowed to use credentials.
41. **Why no Redux?** React Context is enough for this small auth state, and Redux was prohibited.
42. **Why no Docker?** Docker was prohibited for this assessment.
43. **What was actually tested?** 9 backend Supertest tests, 7 frontend RTL tests, live API workflows, and a restart persistence check.
44. **What was not verified?** Browser console automation and responsive visual screenshots.
45. **What happens if MongoDB is offline?** Server startup fails because `connectDatabase` rejects and `server.js` exits.
46. **What happens if JWT_SECRET changes?** Existing signed cookies become invalid.
47. **What happens if a route ID is malformed?** `validateObjectId` or team route validation returns 400.
48. **What happens if a vulnerability does not exist?** `getVulnerability` returns 404.
49. **What happens if an internal exception occurs?** `errorHandler` hides the stack and returns a generic 500.
50. **What is missing for production?** CSRF design, MFA, organization tenancy, password reset, audit export, threat modeling, and deployment hardening.
51. **How is severity sorting ranked?** `listVulnerabilities` explicitly maps Critical, High, Medium, and Low instead of relying on alphabetic database sorting.
52. **What does a vulnerability update log?** Severity changes use `severity_changed`, assignment changes use `assigned`, and other changes use `edited`; details use readable strings.
53. **How are update deadline dates checked?** Zod compares both fields only when both discovery date and deadline are present in the update.
54. **How is the dashboard breakdown shown?** `Dashboard.jsx` renders returned `severity` and `status` arrays and `myOverdueCount`.
55. **What is disabled for an unassigned Developer?** The detail status select, notes field, and Update button are disabled unless that Developer is the assignee or the user is Admin/Analyst.
