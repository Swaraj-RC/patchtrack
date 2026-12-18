# API documentation

All responses use:

```json
{ "success": true, "data": {} }
```

Errors use:

```json
{ "success": false, "error": { "code": "CODE", "message": "Message" } }
```

## Auth

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create Analyst or Developer |
| POST | `/api/auth/login` | Public, limited | Create HTTP-only JWT cookie |
| POST | `/api/auth/logout` | Public | Clear cookie |
| GET | `/api/auth/me` | Authenticated | Get current user |

## Vulnerabilities

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/vulnerabilities` | Authenticated | Search/filter/sort/paginate |
| POST | `/api/vulnerabilities` | Admin or Analyst | Create |
| GET | `/api/vulnerabilities/:id` | Authenticated | Get one |
| PUT | `/api/vulnerabilities/:id` | Admin or Analyst | Update |
| DELETE | `/api/vulnerabilities/:id` | Admin or Analyst | Delete |
| PATCH | `/api/vulnerabilities/:id/status` | Assigned Developer or Admin/Analyst | Update status/notes |
| GET | `/api/vulnerabilities/:id/activities` | Authenticated | Get finding activity |

List query parameters: `search`, `severity`, `status`, `assignee`, `mine`, `sort`, `page`, `limit`.

## Dashboard

| Method | Path | Access |
|---|---|---|
| GET | `/api/dashboard/stats` | Authenticated |
| GET | `/api/dashboard/severity` | Authenticated |
| GET | `/api/dashboard/trends` | Authenticated |

## Team

| Method | Path | Access |
|---|---|---|
| GET | `/api/team` | Authenticated |
| GET | `/api/team/:id` | Authenticated |

## Activities

| Method | Path | Access |
|---|---|---|
| GET | `/api/activities` | Authenticated |

