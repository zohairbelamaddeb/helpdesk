# HelpDesk

Application web de gestion des réclamations et du support client. HelpDesk permet à plusieurs entreprises de traiter leurs demandes dans des espaces séparés, avec un portail client et des outils adaptés aux équipes support.

## Fonctionnalités

- Création d'un espace entreprise avec un premier compte administrateur.
- Connexion multi-organisation et rôles séparés : Super Admin, administrateur d'entreprise, agent support et client.
- Portail client propre à chaque entreprise pour créer et suivre ses réclamations.
- Gestion des réclamations : catégories, priorités, statuts, affectation, historique, conversation et pièces jointes.
- File de traitement pour les agents, avec prise en charge des réclamations accessibles à leur équipe.
- Gestion des agents par invitation, des départements et des règles SLA.
- Tableau de bord, statistiques, export CSV et satisfaction client.
- Base de connaissances accessible selon le rôle.
- Notifications et gestion des organisations et abonnements par le Super Admin.
- Outils d'assistance IA disponibles en option. Ils nécessitent une clé et un fournisseur compatibles configurés côté backend; aucune clé n'est incluse dans le dépôt.

## Rôles

| Rôle | Accès principal |
| --- | --- |
| Super Admin | Organisations, utilisateurs et plans de la plateforme. |
| Admin d'entreprise | Réclamations, agents, départements, SLA, rapports et paramètres de son entreprise. Le premier compte créé lors de l'inscription d'une entreprise reçoit ce rôle. |
| Agent support | File de réclamations, traitement, réponses et base de connaissances de son entreprise. |
| Client | Portail de son entreprise, création et suivi de ses propres réclamations, base de connaissances et évaluation après résolution. |

Les employés sont invités par l'Admin et créent leur mot de passe avec le lien reçu. Tous les rôles utilisent la même page de connexion; le compte et l'organisation déterminent les droits.

## Technologies

- **Frontend:** React, Vite, JavaScript/JSX, Tailwind CSS, React Router, TanStack Query, Recharts.
- **Backend:** PHP 8.3+, Laravel 12, API REST versionnée sous `/api/v1`, Laravel Sanctum.
- **Base de données:** MySQL 8+.
- **Tests backend:** Pest.

## Prérequis

- Node.js 20.19+ ou 22.12+ et npm.
- PHP 8.3+, Composer 2 et les extensions PHP courantes nécessaires à Laravel (`pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `xml`).
- MySQL 8+.

## Démarrage local

### 1. Configurer le backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Créez une base MySQL, puis configurez `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` et `DB_PASSWORD` dans `backend/.env`.

```bash
php artisan migrate
php artisan serve
```

L'API est alors disponible à `http://127.0.0.1:8000`.

### 2. Configurer le frontend

Dans un autre terminal :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Le frontend est servi sur `http://localhost:5173`. `VITE_API_BASE_URL` dans `frontend/.env` doit pointer vers l'API, avec le préfixe `/api/v1` :

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Si Vite choisit un autre port, ajoutez son origine à `CORS_ALLOWED_ORIGINS` dans `backend/.env`.

### Données de démonstration (local uniquement)

Pour créer les organisations et comptes de test fournis :

```bash
cd backend
php artisan db:seed --class=DemoWorkspaceSeeder
```

Les identifiants sont dans [`backend/DEMO_ACCOUNTS.md`](backend/DEMO_ACCOUNTS.md). Le seeder refuse de s'exécuter hors des environnements `local` et `testing`. N'utilisez pas ces comptes comme comptes de production.

## Vérifications et documentation

```bash
cd frontend
npm run build
npm run lint
```

```bash
cd backend
php artisan test
```

- Contrat et endpoints API : [`backend/API_DOCUMENTATION.md`](backend/API_DOCUMENTATION.md).
- Configuration backend et processus en arrière-plan : [`backend/README.md`](backend/README.md).
- Variables d'environnement : [`backend/.env.example`](backend/.env.example) et [`frontend/.env.example`](frontend/.env.example).

## Configuration IA (optionnelle)

Les paramètres OpenRouter sont déjà préconfigurés dans `backend/.env.example`. Copiez-les dans `backend/.env` et ajoutez votre clé à `AI_API_KEY`. Les exemples de modèles sont `openai/gpt-4o-mini` et `openai/text-embedding-3-small`; remplacez-les si ces modèles ne sont pas disponibles dans votre compte OpenRouter. Gardez la clé dans le fichier `.env` local et ne la publiez jamais dans GitHub.

Sans fournisseur configuré, les fonctions classiques de support (réclamations, messages, affectations, SLA et tableaux de bord) restent utilisables.
