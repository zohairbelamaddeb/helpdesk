# Backend HelpDesk

API REST de HelpDesk, développée avec Laravel 12, PHP 8.3+ et MySQL 8+. Les routes versionnées sont définies sous `/api/v1`; l'authentification utilise Laravel Sanctum.

## Installation locale

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Configurez la connexion MySQL (`DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`) dans `.env`, créez la base, puis lancez :

```bash
php artisan migrate
php artisan serve
```

L'API est disponible sur `http://127.0.0.1:8000`. Le frontend local tourne généralement sur `http://localhost:5173`; assurez-vous que son origine figure dans `CORS_ALLOWED_ORIGINS`.

## Processus en arrière-plan

Pour traiter les notifications et tâches en file d'attente, lancez dans un terminal séparé :

```bash
php artisan queue:work
```

Le suivi périodique des échéances SLA requiert aussi le scheduler :

```bash
php artisan schedule:work
```

## IA avec OpenRouter (facultatif)

Le fichier `.env.example` contient déjà les paramètres OpenRouter. Dans `backend/.env`, ajoutez votre clé :

```env
AI_PROVIDER=openai_compatible
AI_API_KEY=collez_votre_cle_openrouter_ici
AI_BASE_URL=https://openrouter.ai/api/v1
AI_CHAT_MODEL=openai/gpt-4o-mini
AI_EMBEDDING_MODEL=openai/text-embedding-3-small
AI_EMBEDDING_DIMENSIONS=1536
```

Adaptez les identifiants des modèles aux modèles disponibles dans votre compte. Le modèle de chat sert aux outils de réponse et d'analyse; le modèle d'embeddings sert à la recherche sémantique et aux résolutions similaires. Après modification, videz le cache de configuration :

```bash
php artisan config:clear
```

Sans `AI_API_KEY`, les fonctions IA ne sont pas disponibles, mais le reste de l'API continue de fonctionner. Gardez cette clé uniquement dans `.env` et ne la publiez pas dans GitHub.

## Données de démonstration et tests

Le seeder de démonstration est réservé au développement local et aux tests :

```bash
php artisan db:seed --class=DemoWorkspaceSeeder
```

Les comptes sont documentés dans [`DEMO_ACCOUNTS.md`](DEMO_ACCOUNTS.md). Pour exécuter les tests :

```bash
php artisan test
```

## Référence API

[`API_DOCUMENTATION.md`](API_DOCUMENTATION.md) décrit les routes, les rôles requis et les formats de requête/réponse.
