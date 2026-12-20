# HelpDesk

A multi-tenant customer support platform for managing complaints from submission to resolution. Each company gets an isolated workspace, a branded client portal, and tools for its support team.

## Features

- Create a company workspace; the first account is registered as its Company Admin.
- One sign-in page for all roles, with organization-aware authentication.
- A company-specific client portal for submitting and tracking complaints.
- Complaint categories, priorities, statuses, assignment, history, conversations, and attachments.
- Agent work queues with automatic routing and agent claiming for unassigned complaints.
- Department and agent management, SLA rules, dashboards, analytics, and CSV export.
- Customer feedback and a company knowledge base.
- Platform-wide organization, user, and plan management for the Super Admin.
- Optional AI assistance for complaint classification, reply suggestions, summaries, and semantic knowledge-base search. AI requires a configured provider key.

## Roles

| Role | Main responsibilities |
| --- | --- |
| Super Admin | Manage platform organizations, users, and subscription plans. |
| Company Admin | Manage the company workspace, complaints, agents, departments, SLAs, reports, knowledge-base articles, and settings. |
| Support Agent | Work on accessible complaints, reply to clients, and use the company knowledge base. |
| Client | Submit and track their own complaints, read published help articles, and rate resolved complaints. |

Agents join through an invitation from their Company Admin and set their own password. Everyone signs in through the same page; the account role and organization determine access.

## Complaint routing

Clients select a complaint category. They do not need to know the company's internal departments or agents. The Company Admin maps categories to departments and adds agents to those departments.

```mermaid
flowchart TD
    A[Client submits a complaint] --> B{Category selected?}
    B -- Yes --> C[Find the department mapped to the category]
    B -- No --> D[AI classifies the complaint<br/>when the queue worker is running]
    D --> C
    C --> E{Available agent in that department?}
    E -- Yes --> F[Assign to the available agent<br/>with the fewest active complaints]
    E -- No --> G{Any other available company agent?}
    G -- Yes --> F
    G -- No --> H[Leave unassigned in the company queue]
    H --> I[Admin can reply directly<br/>or assign it to an agent]

    classDef client fill:#eaf2ff,stroke:#2563eb,color:#172554,stroke-width:2px
    classDef routing fill:#fff4e5,stroke:#f08c00,color:#663c00,stroke-width:2px
    classDef agent fill:#e9f8ef,stroke:#2f9e5b,color:#124b2b,stroke-width:2px
    classDef queue fill:#fff0ed,stroke:#f45135,color:#7a2418,stroke-width:2px
    class A client
    class B,C,D,E,G routing
    class F agent
    class H,I queue
```

If no department matches, the system checks all available company agents. If no agent is available, the complaint remains in the company queue for the Admin to handle or assign.

## Technology stack

- **Frontend:** React, Vite, JavaScript/JSX, Tailwind CSS, React Router, TanStack Query, and Recharts.
- **Backend:** PHP 8.3+, Laravel 12, REST API under `/api/v1`, and Laravel Sanctum.
- **Database:** MySQL 8+.
- **Backend tests:** Pest.

## Requirements

- Node.js 20.19+ or 22.12+ and npm.
- PHP 8.3+, Composer 2, and Laravel extensions including `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, and `xml`.
- MySQL 8+.

## Run locally

### 1. Start the backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Create a MySQL database and set `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` in `backend/.env`. Then run:

```bash
php artisan migrate
php artisan serve
```

The API is available at `http://127.0.0.1:8000`.

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Vite serves the app at `http://localhost:5173`. Set `VITE_API_BASE_URL` in `frontend/.env` to the Laravel API, including `/api/v1`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

If Vite uses a different port, add that origin to `CORS_ALLOWED_ORIGINS` in `backend/.env`.

### Local demo data

To create the sample organizations and accounts:

```bash
cd backend
php artisan db:seed --class=DemoWorkspaceSeeder
```

Demo credentials are listed in [`backend/DEMO_ACCOUNTS.md`](backend/DEMO_ACCOUNTS.md). The seeder only runs in `local` and `testing` environments. Do not use its accounts in production.

## Checks and documentation

```bash
cd frontend
npm run build
npm run lint
```

```bash
cd backend
php artisan test
```

- API endpoint reference: [`backend/API_DOCUMENTATION.md`](backend/API_DOCUMENTATION.md).
- Backend setup and background workers: [`backend/README.md`](backend/README.md).
- Environment templates: [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example).

## Optional OpenRouter configuration

The backend includes optional AI features. OpenRouter-compatible settings are provided in `backend/.env.example`. Copy them into `backend/.env` and add your key to `AI_API_KEY`. Example model IDs are `openai/gpt-4o-mini` for chat and `openai/text-embedding-3-small` for semantic search; use model IDs available to your OpenRouter account.

Keep API keys in local `.env` files. Never commit them to GitHub. Without a provider key, the core complaint workflow, messaging, assignment, SLA, and dashboards remain available.
