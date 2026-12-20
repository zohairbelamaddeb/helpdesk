# HelpDesk Backend

The Laravel 12 REST API for HelpDesk. Requires PHP 8.3+, Composer 2, and MySQL 8+. Versioned API routes are under `/api/v1`; authentication uses Laravel Sanctum.

## Install locally

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Create a MySQL database, configure `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` in `.env`, then run:

```bash
php artisan migrate
php artisan serve
```

The API is available at `http://127.0.0.1:8000`. The frontend usually runs at `http://localhost:5173`; add its origin to `CORS_ALLOWED_ORIGINS`.

## Background workers

Run a queue worker to process queued jobs and notifications:

```bash
php artisan queue:work
```

SLA deadline checks also require the scheduler:

```bash
php artisan schedule:work
```

## Optional AI with OpenRouter

OpenRouter settings are included in `.env.example`. Add your private key to `AI_API_KEY` in `.env`:

```env
AI_PROVIDER=openai_compatible
AI_API_KEY=your_openrouter_key_here
AI_BASE_URL=https://openrouter.ai/api/v1
AI_CHAT_MODEL=openai/gpt-4o-mini
AI_EMBEDDING_MODEL=openai/text-embedding-3-small
AI_EMBEDDING_DIMENSIONS=1536
```

Use model IDs available to your account. The chat model powers complaint assistance; the embedding model powers semantic search and similar-resolution matching. After changing `.env`, clear cached configuration:

```bash
php artisan config:clear
```

Without `AI_API_KEY`, AI endpoints are unavailable while the rest of the API continues to work. Keep the key in `.env` and never commit it.

## Demo data and tests

The demo seeder is restricted to local and testing environments:

```bash
php artisan db:seed --class=DemoWorkspaceSeeder
```

See [`DEMO_ACCOUNTS.md`](DEMO_ACCOUNTS.md) for local credentials. Run backend tests with:

```bash
php artisan test
```

## API reference

[`API_DOCUMENTATION.md`](API_DOCUMENTATION.md) documents endpoints, roles, and request/response formats.
