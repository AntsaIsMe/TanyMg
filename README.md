# TanyMG

Plateforme de gestion foncière : parcelles géoréférencées, environnements (réseaux et risques)
et comptes utilisateurs. Monorepo React + Node/Express + PostgreSQL/PostGIS.

```
frontend/   React 19 + Vite + Tailwind v4 (carte Leaflet)
backend/    API Express (ESM), routes auto-chargées depuis src/routes/*Routes.js
db/         schema.sql (PostgreSQL + PostGIS)
docs/       api.http, curl.md
mock/       jeux de données
```

## Prérequis

- Node.js 18+ (le smoke test utilise `fetch` global)
- PostgreSQL 14+ avec l'extension **PostGIS**
- npm

## Installation

```bash
# API
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Variables d'environnement (`backend/.env`)

| Variable | Défaut | Rôle |
|---|---|---|
| `PORT` | `3000` | port d'écoute de l'API |
| `DB_HOST` | `localhost` | hôte PostgreSQL (connexion uniquement) |
| `DB_PORT` | `5432` | port PostgreSQL |
| `DB_USER` / `DB_PASSWORD` | `postgres` / — | identifiants |
| `DB_NAME` | `tany_mg` | base utilisée |
| `DB_SSL` | — | `true` pour activer TLS |
| `PUBLIC_API_URL` | — | URL publique de l'API (logs de démarrage, `servers[]` de Swagger UI), ex. `https://api.tany.mg` ; sinon URL relative à la page |

`backend/.env` n'est pas versionné : créez-le à partir des valeurs ci-dessus.

### Base de données

```bash
cd backend
node scripts/init-db.js
```

Le script crée la base si elle manque, applique `db/schema.sql` puis insère un jeu de démonstration.
**Il est destructif** : il recrée les tables et perd les données existantes.

Données de démonstration disponibles pour les tests :

| Ressource | Valeur |
|---|---|
| Parcelle | `PARC-TEST-001` |
| Environnement | `1` (Route principale) |
| Statut | `disponible`, `reserve`, `vendu` |
| Compte | `1` — `vendeur.test@tany.mg` / `test1234` |

### Lancement

```bash
cd backend && npm run dev      # API sur http://localhost:3000
cd frontend && npm run dev     # interface sur http://localhost:5173
```

## Documentation de l'API

Une fois le serveur lancé :

| URL | Contenu |
|---|---|
| <http://localhost:3000/api-docs> | **Swagger UI** — documentation interactive, bouton `Try it out` |
| <http://localhost:3000/api-docs.json> | spécification OpenAPI 3.0 brute (importable dans Postman, Insomnia, codegen) |

La spec est construite par `backend/src/docs/swagger.js` (info, serveurs, tags, composants partagés)
et les annotations JSDoc `@openapi` contenues dans `backend/src/docs/*.docs.js`.
Ajouter un endpoint = ajouter son bloc d'annotation dans le fichier de la ressource.

### Endpoints

Toutes les réponses suivent l'enveloppe `{ message, data }` ; les erreurs suivent `{ error }`.
Les chemins sont préfixés par `/api/<ressource>` (montage automatique depuis le nom du fichier de routes).

| Ressource | Méthodes | Particularités |
|---|---|---|
| `/api/parcelle` | `GET`, `POST`, `GET /:id`, `PUT /:id`, `DELETE /:id` | géométrie GeoJSON `MultiPolygon` (SRID 4326), surface calculée par trigger |
| `/api/environnement` | idem | `nom_environnement` unique, énumérations `categorie`/`type`/`niveau` |
| `/api/statut` | idem | clé `code_statut`, couleur `#RRGGBB` |
| `/api/fournir` | idem, clé composite | `/api/fournir/{numero_parcelle}/{numero_environnement}` |
| `/api/user` | idem | **stub** : aucune persistance (voir Limites) |

Sur les listes de `parcelle`, `environnement` et `statut`, deux paramètres de tri sont acceptés :
`?orderBy=<colonne>&orderDir=asc|desc`. Une colonne non autorisée est ignorée silencieusement.
Il n'y a **pas de pagination**.

### Coloration des parcelles sur la carte

La carte colore chaque parcelle avec `statut.couleur_statut`. Les données de
`/api/parcelle` et `/api/statut` sont jointes côté client via `code_statut`.
L'architecture, les couleurs de repli et les commandes de vérification sont
documentées dans [`docs/parcelle-coloration.md`](docs/parcelle-coloration.md).

## Tester les routes

Quatre moyens, détaillés dans [`docs/curl.md`](docs/curl.md) :

1. **Swagger UI** — <http://localhost:3000/api-docs>, bouton `Try it out`. Le plus rapide pour
   découvrir et manipuler un endpoint ; les identifiants de démonstration sont rappelés en haut de page.
2. **Scénario complet** — ouvrir [`docs/api.http`](docs/api.http) avec l'extension REST Client (VS Code)
   ou le client HTTP de JetBrains. Les blocs s'enchaînent (création → lecture → mise à jour → suppression)
   et réutilisent les identifiants des réponses précédentes.
3. **Ligne de commande** — exemples `curl` et `Invoke-RestMethod` (PowerShell) dans
   [`docs/curl.md`](docs/curl.md), y compris les cas d'erreur 400/404.
4. **Smoke test automatique** :

   ```bash
   cd backend
   npm run smoke
   ```

   Le script valide la spec OpenAPI, parcourt tous les endpoints puis exécute un cycle CRUD complet
   sur des données temporaires (préfixe `SMK`) qu'il supprime ensuite. Une ligne `✅` par vérification,
   code de sortie `1` en cas d'échec — utilisable en CI. Variables : `SMOKE_BASE_URL`,
   `SMOKE_NUMERO_COMPTE`.

## Limites connues

- `backend/src/controllers/userController.js` est un **stub** : les cinq handlers renvoient des réponses
  codées en dur (`data: "res here"`), sans accès à la table `compte`. Ces routes sont marquées
  `x-stub: true` dans la documentation.
- Les violations de contraintes (doublon, clé étrangère) remontent en `500` : aucun `409`/`422` n'est géré.
- Pas de pagination ni de filtre sur les listes, seulement le tri `orderBy`/`orderDir`.
- Le montage des routes dans `backend/src/index.js` est asynchrone (`forEach` + `async`) : après le
  démarrage, les tout premiers appels peuvent recevoir un `404` pendant quelques millisecondes.
  `npm run smoke` attend que le serveur réponde avant de commencer.
