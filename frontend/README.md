# HelpDesk Frontend

The React and Vite application for HelpDesk. It uses JavaScript/JSX and communicates with the Laravel API under `/api/v1`.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` in `.env` if the API is not available at `http://127.0.0.1:8000/api/v1`. Vite defaults to `http://localhost:5173`.

## Scripts

```bash
npm run dev      # start the local development server
npm run build    # create a production build in dist/
npm run preview  # preview the production build
npm run lint     # run Oxlint
```

See the [main README](../README.md) for roles, features, and full-stack setup. The API contract is documented in [`backend/API_DOCUMENTATION.md`](../backend/API_DOCUMENTATION.md).
