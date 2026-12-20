# HelpDesk SaaS — API Integration Guide

Base URL: `http://localhost:8000/api/v1` (replace host in production). All endpoints accept and return `application/json` unless noted (file downloads, CSV export).

This document is the authoritative reference for the React frontend team. It complements, but does not replace, the auto-generated OpenAPI spec (`php artisan l5-swagger:generate` → `/api/documentation`), which currently only has the root info block populated — **this file is the complete reference until per-endpoint Swagger attributes are added.**

---

## Table of contents

1. [Conventions](#1-conventions)
2. [Authentication](#2-authentication)
3. [Roles & permissions matrix](#3-roles--permissions-matrix)
4. [Auth endpoints](#4-auth-endpoints)
5. [Profile](#5-profile)
6. [Organization](#6-organization)
7. [Users / Agents](#7-users--agents)
8. [Invitations](#8-invitations)
9. [Departments](#9-departments)
10. [Tickets](#10-tickets)
11. [Ticket messages](#11-ticket-messages)
12. [Attachments](#12-attachments)
13. [Notifications](#13-notifications)
14. [SLA configuration](#14-sla-configuration)
15. [Analytics](#15-analytics)
16. [Customer feedback](#16-customer-feedback)
17. [Knowledge base](#17-knowledge-base)
18. [Subscriptions](#18-subscriptions)
19. [AI endpoints](#19-ai-endpoints)
20. [Super Admin endpoints](#20-super-admin-endpoints)
21. [Background processing requirements](#21-background-processing-requirements)
22. [Error reference](#22-error-reference)

---

## 1. Conventions

### Response envelope

Every endpoint (success or failure) returns the same JSON shape:

```json
{
  "success": true,
  "message": "OK",
  "data": { }
}
```

```json
{
  "success": false,
  "message": "You do not have permission to perform this action.",
  "errors": null
}
```

Laravel's default validation-error response (HTTP 422) is a **different shape** and is NOT wrapped in this envelope — see [§22](#22-error-reference).

### Pagination

List endpoints use Laravel's paginator. The `data` field is the paginator's own JSON shape:

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "data": [ /* array of resource objects */ ],
    "links": { "first": "...", "last": "...", "prev": null, "next": "..." },
    "meta": {
      "current_page": 1,
      "from": 1,
      "last_page": 4,
      "per_page": 20,
      "to": 20,
      "total": 73
    }
  }
}
```

Query parameters supported on every paginated list endpoint:

| Param | Type | Default | Notes |
|---|---|---|---|
| `page` | int | 1 | Standard Laravel pagination |
| `per_page` | int | 20 | Capped by endpoint; not all endpoints expose this |

### Dates

All timestamps are ISO-8601 UTC strings (Laravel's default `Carbon` JSON serialization), e.g. `"2026-12-12T14:30:00.000000Z"`.

### Authentication header

Every protected endpoint requires:

```
Authorization: Bearer <token>
Accept: application/json
```

---

## 2. Authentication

HelpDesk uses **Laravel Sanctum** personal access tokens (not SPA cookie sessions). Flow:

1. Call `POST /auth/login` (or one of the register endpoints) → receive `token`.
2. Store the token client-side (e.g. secure storage / httpOnly-adjacent strategy of your choice — this is a token API, not cookie-based, so standard XSS precautions apply to wherever you persist it).
3. Send `Authorization: Bearer <token>` on every subsequent request.
4. Call `POST /auth/logout` to revoke the current token.

Tokens do not expire by default (`config/sanctum.php` → `expiration: null`). Revoke via logout, or extend the config if you want TTL-based expiry.

**Multi-tenant login**: because a user's email is only unique *within* an organization (not globally), login requires the organization's slug — except for the Super Admin, who has no organization:

```json
// Company Admin / Support Agent / Client login
{ "organization_slug": "acme-corp", "email": "admin@acme.test", "password": "password" }

// Super Admin login
{ "email": "superadmin@helpdesk.test", "password": "password" }
```

---

## 3. Roles & permissions matrix

| Role | Value | Organization-bound? |
|---|---|---|
| Super Admin | `super_admin` | No (`organization_id` is `null`) |
| Company Admin | `company_admin` | Yes |
| Support Agent | `support_agent` | Yes |
| Client | `client` | Yes |

**Tenant isolation.** Every organization-owned table (`tickets`, `departments`, `knowledge_base_articles`, etc.) is automatically filtered to the authenticated user's `organization_id` at the model layer (see `app/Models/Concerns/BelongsToOrganization.php`) for every role **except Super Admin**. Because of this, **Super Admin cannot use the regular tenant-business endpoints at all** (tickets, departments, organization/current, knowledge base, SLA, analytics, feedback, subscriptions/current, AI endpoints) — calling any of them as Super Admin returns `403`. Super Admin has its own dedicated, explicitly cross-tenant endpoint family under `/super-admin/*` (see [§20](#20-super-admin-endpoints)).

**Support Agent ticket visibility** (important, and non-obvious — read before building the agent UI): an agent can see/open a ticket if, and only if:
- it is **assigned to them**, OR
- it is **unassigned** AND either has **no department resolved yet** (general queue — visible to any agent) or is routed to a **department the agent belongs to**.

An agent never sees a ticket assigned to a different agent, and never sees an unassigned ticket routed to a department they don't belong to. This rule is enforced identically in both the `GET /tickets` listing filter and the `TicketPolicy` used by `GET /tickets/{id}`, replying, adding internal notes, and all AI actions on a ticket — so what an agent sees in the list is exactly what they can open.

| Capability | Super Admin | Company Admin | Support Agent | Client |
|---|:---:|:---:|:---:|:---:|
| Manage organizations (create/suspend) | ✅ | — | — | — |
| View own organization | — | ✅ | ✅ | ✅ |
| Update own organization | — | ✅ | — | — |
| Manage departments | — | ✅ | view only | view only |
| Invite staff | — | ✅ | — | — |
| Create tickets | — | — | — | ✅ |
| View all org tickets | — | ✅ | assigned + reachable unassigned only | own only |
| Update ticket (edit fields) | — | ✅ | assigned only | — |
| Delete/archive ticket | — | ✅ | — | — |
| Assign/reassign ticket | — | ✅ | — | — |
| Claim reachable unassigned ticket | — | — | ✅ | — |
| Reply to ticket | — | ✅ | assigned only | own ticket only |
| Add internal note | — | ✅ | assigned/reachable only | — |
| Rate resolved ticket | — | — | — | own ticket only |
| Configure SLA | — | ✅ | — | — |
| View analytics dashboard | — | ✅ | — | — |
| Manage knowledge base | — | ✅ | — | — |
| View knowledge base | — | ✅ | ✅ | published only |
| AI: classify / priority / summarize / reply suggestion / sentiment / similar-resolutions | — | ✅ | assigned/reachable ticket only | — |
| AI: knowledge base search | — | ✅ | ✅ | ✅ |
| AI: admin insights / usage | — | ✅ | — | — |
| Manage subscription plans | ✅ | — | — | — |

---

## 4. Auth endpoints

### `POST /auth/register-organization` — public
Self-service signup: creates a new Organization (FREE plan) + its first Company Admin.

Request:
```json
{
  "organization_name": "Acme Corp",
  "admin_name": "Jane Admin",
  "admin_email": "jane@acme.test",
  "password": "password123",
  "password_confirmation": "password123"
}
```
`201 Created`:
```json
{
  "success": true,
  "message": "Organization registered successfully.",
  "data": {
    "organization": { "id": 1, "name": "Acme Corp", "slug": "acme-corp", "status": "active", "...": "..." },
    "user": { "id": 1, "role": "company_admin", "...": "..." },
    "token": "1|abcdef123456..."
  }
}
```

### `POST /auth/register-client` — public
A client self-registers against one company's workspace.
```json
{ "organization_slug": "acme-corp", "name": "John Client", "email": "john@client.test", "password": "password123", "password_confirmation": "password123" }
```
`201 Created` → `{ "data": { "user": {...}, "token": "..." } }`. `403` if the organization is suspended.

### `POST /auth/login` — public
See [§2](#2-authentication). `200 OK` → `{ "data": { "user": {...}, "token": "..." } }`. `422` on bad credentials, `403` if account deactivated or organization suspended.

### `POST /auth/forgot-password` — public
`{ "email": "..." }` → `200 OK` (email sent via the `mail` driver) or `422`.

### `POST /auth/reset-password` — public
`{ "token": "...", "email": "...", "password": "...", "password_confirmation": "..." }` → `200`/`422`.

### `POST /auth/logout` — auth required
No body. Revokes the current Sanctum token. `200 OK`.

### `GET /auth/me` — auth required
Returns the authenticated user (with `organization` loaded). `200 OK`.

### `POST /auth/email/verification-notification` — auth required
Resends the verification email. `200 OK`.

### `GET /auth/email/verify/{id}/{hash}` — signed URL, no login required
Verifies the email using the signed link from the verification email, then redirects to the frontend verification-success page. The signed URL expires according to Laravel's `auth.verification.expire` setting.

---

## 5. Profile

### `PUT /profile` — any authenticated role
```json
{ "name": "New Name", "phone": "+1 555 0100", "current_password": "old", "password": "new12345", "password_confirmation": "new12345" }
```
All fields optional; `current_password` is required only if `password` is present. `200 OK` → updated `UserResource`.

---

## 6. Organization

> Company Admin / Support Agent / Client only — **not Super Admin** (see [§3](#3-roles--permissions-matrix)).

### `GET /organizations/current`
Returns the caller's organization. `200 OK`.

### `PUT /organizations/current` — Company Admin only
```json
{ "name": "...", "contact_email": "...", "contact_phone": "...", "settings": { "business_hours": "9-5" } }
```
`200 OK`.

### `POST /organizations/current/logo` — Company Admin only
`multipart/form-data`, field `logo` (image, max 2 MB). `200 OK` with updated organization (`logo_path` set).

---

## 7. Users / Agents

### `GET /users` — Company Admin, Super Admin
Company Admin: lists their own organization's users. Super Admin: lists **all** users platform-wide, optionally filtered with `?organization_id=`.
Query: `role`, `department_id`, `search`, `page`, `per_page`.

### `GET /users/{id}`
Visible if: Super Admin (any user), Company Admin (same org), or the user themselves.

### `PUT /users/{id}`
Self-update always allowed (name/phone/password via `/profile` is preferred for that). A Company Admin may additionally update any user in their org:
```json
{
  "name": "...", "phone": "...",
  "is_active": true,
  "is_available": true,
  "max_concurrent_tickets": 15,
  "specializations": ["billing", "technical_support"],
  "department_ids": [1, 3]
}
```
`is_active` can only be set by a Company Admin (`422` otherwise). `department_ids` must reference departments in the **same organization** as the acting admin (validated server-side).

### `DELETE /users/{id}` — Company Admin only
Soft-deactivates then soft-deletes the user (cannot delete self). `200 OK`.

---

## 8. Invitations

> Company Admin only (except `accept`, which is public).

### `GET /invitations` — Company Admin
Lists pending (unaccepted) invitations for the org.

### `POST /invitations` — Company Admin
```json
{ "email": "newagent@acme.test", "role": "support_agent", "department_id": 2 }
```
`role` is `company_admin` or `support_agent`. Sends an email with an acceptance link. `201 Created`.

### `POST /invitations/{token}/accept` — public
```json
{ "name": "New Agent", "password": "password123", "password_confirmation": "password123" }
```
`201 Created` → `{ "user": {...}, "token": "..." }`. `410 Gone` if expired or already accepted.

### `DELETE /invitations/{id}` — Company Admin
Revokes a pending invitation.

---

## 9. Departments

### `GET /departments`
Any staff/client role in the org. Returns all departments with `agents_count`.

### `POST /departments` — Company Admin
```json
{ "name": "Technical Support", "description": "...", "categories": ["technical_support", "service_problems"] }
```
`categories` must be a subset of the allowed ticket categories (`config('ai.categories')`): `technical_support`, `billing`, `account_issues`, `service_problems`, `general_inquiry`, `other`.

### `PUT /departments/{id}` — Company Admin
Partial update of `name`, `description`, `categories`, `is_active`.

### `DELETE /departments/{id}` — Company Admin

### `POST /departments/{id}/agents` — Company Admin
```json
{ "agent_ids": [3, 5, 8] }
```
Replaces the department's agent roster (sync). Each id must be a **Support Agent in the same organization** as the department — enforced server-side.

---

## 10. Tickets

### `GET /tickets`
Visibility depends on role — see [§3](#3-roles--permissions-matrix). Query filters:

| Param | Values |
|---|---|
| `status` | `new`, `open`, `in_progress`, `waiting_for_customer`, `resolved`, `closed`, `escalated` |
| `priority` | `low`, `medium`, `high`, `urgent` |
| `category` | `technical_support`, `billing`, `account_issues`, `service_problems`, `general_inquiry`, `other` |
| `department_id` | int |
| `assigned_agent_id` | int |
| `unassigned_only` | `true`/ `false` (filter to reachable unassigned tickets) |
| `search` | string (matches title or reference) |
| `overdue_only` | `true`/`false` |
| `sort` | `created_at`, `-created_at`, `priority`, `-priority`, `status`, `resolution_due_at` (prefix `-` = descending) |
| `page`, `per_page` | pagination |

### `POST /tickets` — Client only
```json
{ "title": "Cannot log in", "description": "I get an error when...", "category": "account_issues", "priority": "high" }
```
`category`/`priority` optional — if `category` omitted, `ClassifyTicketJob` runs **asynchronously** and may fill it in once AI classification completes (requires a queue worker — see [§21](#21-background-processing-requirements)). Auto-assignment is also attempted synchronously at creation time and again after classification. Category tickets route to a matching department; `general_inquiry` and `other` go to the shared company support queue. If that department has no available eligible agent, assignment falls back to another eligible support agent in the organization. `201 Created` → full `TicketResource`.

### `GET /tickets/{id}`
### `PUT /tickets/{id}`
Company Admin: any field. Support Agent: only if assigned to them. Body (all optional):
```json
{ "title": "...", "description": "...", "category": "billing", "priority": "urgent", "status": "in_progress" }
```
Changing `status` runs the full status-change side effects (timestamps, client notification, SLA resolution indexing if set to `resolved`).

### `DELETE /tickets/{id}` — Company Admin only
Soft-deletes (archives).

### `POST /tickets/{id}/assign` — Company Admin only
```json
{ "agent_id": 7 }
```
`agent_id` must be a Support Agent in the same org. Works for both first assignment and reassignment.

### `POST /tickets/{id}/claim` — Support Agent only
An agent may claim an unassigned ticket visible to them (general queue or one of their departments). The claim is atomic; if another agent claims first, or the agent has reached their active-ticket limit, the API returns `409`. Claiming records assignment history and notifies the agent.

### `GET /portal/{slug}` — Public company portal identity
Returns only an active organization's public id, name, slug, and logo path. It exposes no tickets, users, settings, or contact information. Each company can share its tenant-specific portal URL with clients.

### `GET /tickets/{id}/history`
Chronological audit trail (status changes, assignments, escalations).

### `POST /tickets/{id}/feedback` — Client (own ticket, must be `resolved`)
```json
{ "rating": 5, "comment": "Great support!" }
```
`201 Created`; `409 Conflict` if already rated; `403` if not resolved or not the ticket's own client.

---

## 11. Ticket messages

### `GET /tickets/{id}/messages`
Returns the full conversation. **Internal notes are always excluded for Clients**, both here and transitively anywhere a client can reach a ticket's conversation (enforced at the query level, not just by hiding them in a UI).

### `POST /tickets/{id}/messages`
`multipart/form-data` if attaching files, otherwise JSON:
```json
{ "body": "Thanks for the update, trying that now.", "is_internal_note": false }
```
`is_internal_note: true` requires staff access to the ticket (Company Admin, or the assigned/reachable Support Agent) — see `TicketPolicy::addInternalNote`. Attachments: `attachments[]` (multipart, max 10 MB each). `201 Created`.

---

## 12. Attachments

### `GET /attachments/{id}/download`
Streams the file. Requires `view` access to the parent ticket; additionally, a Client is forbidden from downloading an attachment that belongs to an internal note.

---

## 13. Notifications

Standard Laravel database notifications (`notifications` table), one list per user.

### `GET /notifications` — any role
`?unread_only=true` to filter.

### `GET /notifications/unread-count`
`{ "data": { "count": 4 } }`

### `POST /notifications/{id}/read`
### `POST /notifications/read-all`

---

## 14. SLA configuration

### `GET /sla`
Any staff/client in the org — returns the organization's configured SLA rules per priority (falls back to platform defaults in `SlaService::DEFAULTS` if none configured).

### `POST /sla` — Company Admin only
Upsert (by priority):
```json
{ "priority": "urgent", "response_minutes": 15, "resolution_minutes": 120, "auto_escalate": true }
```

---

## 15. Analytics

> Company Admin only.

### `GET /analytics/dashboard`
Query: `from`, `to` (ISO dates, default: last 30 days).
```json
{
  "data": {
    "date_range": { "from": "2026-11-12", "to": "2026-12-12" },
    "total_tickets": 42, "new_tickets": 3, "open_tickets": 10, "in_progress_tickets": 5,
    "resolved_tickets": 20, "overdue_tickets": 2,
    "average_response_minutes": 38.2, "average_resolution_minutes": 410.5,
    "sla_compliance_rate": 91.3,
    "agent_workload": [ { "id": 3, "name": "Alice", "is_available": true, "active_tickets_count": 4, "resolved_tickets_count": 12 } ],
    "customer_satisfaction": { "total_ratings": 18, "average_rating": 4.6 },
    "ticket_categories": { "billing": 10, "technical_support": 15 },
    "ticket_priority_distribution": { "low": 5, "medium": 20, "high": 12, "urgent": 5 }
  }
}
```

### `GET /analytics/export`
Streams a CSV file (`Content-Type: text/csv`) of tickets in the date range — **not** wrapped in the standard JSON envelope, it's a raw file download.

---

## 16. Customer feedback

### `POST /tickets/{id}/feedback` — see [§10](#10-tickets)

### `GET /feedback/stats` — Company Admin only
```json
{ "data": { "total_ratings": 42, "average_rating": 4.3, "distribution": { "5": 30, "4": 8, "3": 3, "2": 1, "1": 0 } } }
```

---

## 17. Knowledge base

### `GET /knowledge-base`
Client: published articles only. Staff: all articles. Query: `category`, `search` (MySQL `FULLTEXT` match on title+content — **requires the `mysql` driver**; not supported when running against SQLite, e.g. in the test suite).

### `GET /knowledge-base/{id}`
`content` field is only included on this single-resource endpoint (omitted from list responses for payload size).

### `POST /knowledge-base` — Company Admin
```json
{ "title": "How to reset your password", "category": "account_issues", "content": "...", "excerpt": "...", "is_published": true }
```

### `PUT /knowledge-base/{id}` — Company Admin
### `DELETE /knowledge-base/{id}` — Company Admin

---

## 18. Subscriptions

### `GET /subscriptions/current` — Company Admin only
```json
{
  "data": {
    "subscription": { "id": 1, "status": "active", "plan": { "name": "pro", "max_agents": 15, "monthly_ticket_limit": 2000 } },
    "current_agent_count": 3,
    "agent_limit_reached": false,
    "ticket_limit_reached": false
  }
}
```
Plan management (create/update plans, assign a plan to an org) is Super Admin-only — see [§20](#20-super-admin-endpoints).

---

## 19. AI endpoints

All AI endpoints return **`503 Service Unavailable`** with a clear `message` (never a fabricated result, never a generic 500) if `AI_API_KEY` is unset or the provider request fails — see `app/Services/AI/Exceptions/AIProviderException.php`. The rest of the API is fully usable without AI configured.

| Method & path | Roles | Notes |
|---|---|---|
| `POST /ai/tickets/{id}/classify` | Support Agent (assigned/reachable), Company Admin | Also callable automatically in the background on ticket creation |
| `POST /ai/tickets/{id}/classify/correct` | same | `{ "category": "billing" }` — manual override, sets `category_overridden: true` |
| `POST /ai/tickets/{id}/suggest-priority` | same | Suggestion only — never auto-applied |
| `POST /ai/messages/{id}/analyze-sentiment` | same (via the message's ticket) | |
| `POST /ai/tickets/{id}/suggest-reply` | same | **Never sends anything** — returns `{ "suggestion": "..." }` for the agent to review/edit/send via `POST /tickets/{id}/messages` |
| `POST /ai/tickets/{id}/summarize` | same | |
| `POST /ai/search-knowledge-base` | Client, Support Agent, Company Admin (**not** Super Admin) | `{ "problem": "I can't log in" }` → ranked published articles for the caller's own org only |
| `GET /ai/tickets/{id}/similar-resolutions` | Support Agent (assigned/reachable), Company Admin | Semantic recall from previously resolved tickets in the same org |
| `GET /ai/ticket-insights` | Company Admin only | Aggregated, anonymized trend summary |
| `GET /ai/usage` | Company Admin only | Token usage / failure counts per AI feature |

"same" = identical role rule as the row above it (Support Agent limited to the ticket they're assigned to, or an unassigned ticket in a department they belong to — [§3](#3-roles--permissions-matrix)).

Example — classify:
```
POST /ai/tickets/42/classify
```
`200 OK`:
```json
{ "success": true, "message": "OK", "data": { "category": "billing", "confidence": 0.92, "suggested_department": "billing", "reasoning": "Mentions an invoice discrepancy" } }
```
`503`:
```json
{ "success": false, "message": "AI provider is not configured. Set AI_API_KEY ... to enable AI features.", "errors": null }
```

---

## 20. Super Admin endpoints

> All under `/super-admin/*`, role `super_admin` only. These are the **only** endpoints through which Super Admin interacts with tenant data — deliberately cross-tenant, with explicit filters rather than implicit tenant scoping.

| Method & path | Body / Query | Notes |
|---|---|---|
| `GET /super-admin/organizations` | `?status=&search=&page=&per_page=` | All organizations, with `users_count`/`tickets_count` |
| `POST /super-admin/organizations` | `{ name, admin_name, admin_email, password, plan_id? }` | Creates org + its first Company Admin |
| `PATCH /super-admin/organizations/{id}/status` | `{ "status": "suspended" }` (`active`\|`suspended`\|`pending`) | Suspending blocks all of that org's users via `org.active` middleware |
| `GET /super-admin/users` | `?organization_id=&role=&page=&per_page=` | All users platform-wide |
| `GET /super-admin/stats` | — | Platform dashboard: org/user/ticket counts, subscriptions by plan |
| `GET /super-admin/plans` | — | List subscription plans |
| `POST /super-admin/plans` | `{ name, display_name, max_agents, monthly_ticket_limit, features[], price_monthly }` | `name` ∈ `free`,`pro`,`enterprise` |
| `PATCH /super-admin/plans/{id}` | partial | |
| `POST /super-admin/subscriptions` | `{ organization_id, plan_id }` | Assigns a plan to an org (no payment gateway — out of spec scope) |

---

## 21. Background processing requirements

**The API works correctly with zero background processes running** — synchronous fallbacks exist for the core flow (e.g. ticket creation attempts assignment immediately). However, several features are either delayed, silently skipped, or never triggered at all without the processes below running. This section is the authoritative list — **read it before QA'ing "AI classification doesn't seem to work" or "I never get an email."**

### Requires a queue worker (`php artisan queue:work`)

Default queue connection is `database` (`QUEUE_CONNECTION=database` in `.env.example`) — jobs sit in the `jobs` table until a worker processes them. If you set `QUEUE_CONNECTION=sync` instead, everything below runs inline during the request instead (simpler for local dev, but makes AI-classification-induced latency part of the ticket-creation request, and a failed job has no retry).

| Feature | Mechanism | What happens without a worker |
|---|---|---|
| AI ticket classification on creation | `ClassifyTicketJob` dispatched from `TicketService::createTicket()` | Ticket keeps `category: null` (or whatever the client submitted) until a worker eventually runs the job; auto-assignment that depends on category stays in the unassigned queue until then |
| Resolution-memory indexing | `IndexResolvedTicketJob` dispatched from `TicketService::changeStatus()` on resolve | The ticket is resolved correctly, but it never becomes available to `AI Similar Resolutions` for future tickets |
| **All Notifications** (ticket assigned, new message, status changed, SLA warning, invitation) | Every class in `app/Notifications/` implements `ShouldQueue` | Without a worker, queued notifications simply **never get delivered** (they sit in the `jobs` table) — this is a correctness-critical gap, not just a latency one. (Note: these were fixed to implement `ShouldQueue` as part of this review — see the modified-files summary.) |
| Scheduled SLA check execution | `CheckSlaDeadlinesJob` (itself `ShouldQueue`) is *dispatched* by the scheduler, but still *runs* on a queue worker | The scheduler firing with no worker running means the job is enqueued but never executes |

### Requires the scheduler (`php artisan schedule:work`, or a cron entry calling `schedule:run` every minute)

| Feature | Mechanism | What happens without it |
|---|---|---|
| SLA deadline warnings & auto-escalation | `routes/console.php`: `Schedule::job(new CheckSlaDeadlinesJob)->everyFiveMinutes()` | Tickets never get flagged as approaching/overdue, agents never get the warning notification, and `auto_escalate` never fires — `resolution_due_at` is still stored and `Ticket::isOverdue()`/the analytics dashboard's `overdue_tickets` count still reflect reality (computed on read), but nothing proactively notifies anyone or changes status to `escalated` |

### Requires neither (works purely synchronously / on-request)

- Auth, tickets CRUD, messaging, departments, invitations, knowledge base, SLA configuration, analytics (computed live from the DB on each request), feedback, subscriptions, all AI endpoints called directly by the frontend (classify/suggest-reply/summarize/etc. — these are synchronous HTTP calls to the AI provider inside the request, not queued jobs).
- The **first assignment attempt** on ticket creation (`TicketService::createTicket()` calls `TicketAssignmentService::autoAssign()` synchronously, in addition to dispatching the classification job) — so a ticket with a category already set by the client gets assigned immediately with no worker needed.

### Production recommendation

```bash
# Process 1: web server (php artisan serve, or nginx+php-fpm)
# Process 2:
php artisan queue:work --tries=3 --backoff=5
# Process 3 (or a single cron line instead):
php artisan schedule:work
# OR, in production, a single crontab entry:
# * * * * * cd /path-to-project && php artisan schedule:run >> /dev/null 2>&1
```
Use a process manager (Supervisor, systemd, Laravel Forge/Horizon) to keep the queue worker and scheduler alive and auto-restarting in production — `queue:work` exits on unhandled fatal errors or code deploys and must be configured to restart.

---

## 22. Error reference

| HTTP status | Meaning | Shape |
|---|---|---|
| `200` / `201` | Success | Standard envelope, `success: true` |
| `401` | Not authenticated / invalid or missing token | `{"message": "Unauthenticated."}` (Laravel default, not the custom envelope) |
| `403` | Authenticated but not authorized (role/policy denied), or organization suspended | Standard envelope, `success: false`, OR Laravel's default `{"message": "..."}` when thrown via `abort(403, ...)` from middleware |
| `404` | Resource not found, **or** it exists but is outside the caller's tenant (the global scope makes another org's row indistinguishable from "doesn't exist" — this is intentional, see tenant isolation notes in [§3](#3-roles--permissions-matrix)) | `{"message": "No query results for model [App\\Models\\Ticket] 123"}` |
| `409` | Conflict (e.g. duplicate feedback rating) | Standard envelope |
| `410` | Gone (expired/already-used invitation) | Standard envelope |
| `422` | Validation failure | **Laravel's default shape**, not the custom envelope: `{"message": "The given data was invalid.", "errors": {"field": ["message"]}}` |
| `422` | Also used for a well-formed-but-inapplicable request (e.g. Super Admin hitting an org-scoped AI endpoint via the controller-level guard, rating a non-resolved ticket is `403` not `422` — check the specific endpoint's doc above) | Standard envelope or Laravel default, varies by source — see the endpoint's own notes |
| `429` | Rate limited (default Sanctum/API throttle) | Laravel default |
| `503` | AI feature unavailable (not configured, provider error, or feature-flag disabled) | Standard envelope, `success: false`, with a specific, non-fabricated message |
| `500` | Unhandled server error | Only in genuinely unexpected cases — report these as bugs; every known failure mode in this API is mapped to one of the codes above |

**Frontend implementation note:** because `422` validation errors and `401` use Laravel's default (unwrapped) shape while most other errors use the `{success, message, data/errors}` envelope, your HTTP client's error interceptor should check for the presence of `errors` (object of field→messages) for form validation display, and fall back to `message` for everything else, rather than assuming one fixed shape for all non-2xx responses.
