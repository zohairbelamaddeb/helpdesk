# Frontend HelpDesk

Interface React/Vite en JavaScript/JSX pour HelpDesk. Elle communique avec l'API Laravel via `/api/v1`.

## Démarrage

```bash
npm install
cp .env.example .env
npm run dev
```

Configurez `VITE_API_BASE_URL` dans `.env` si l'API n'est pas disponible à `http://127.0.0.1:8000/api/v1`. Vite démarre par défaut sur `http://localhost:5173`.

## Scripts

```bash
npm run dev      # serveur local
npm run build    # build de production dans dist/
npm run preview  # prévisualisation du build
npm run lint     # analyse statique Oxlint
```

Consultez le [README principal](../README.md) pour les fonctionnalités, les rôles et le démarrage complet frontend/backend. Le contrat API se trouve dans [`backend/API_DOCUMENTATION.md`](../backend/API_DOCUMENTATION.md).
