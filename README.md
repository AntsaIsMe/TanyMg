# TanyMG
<img width="1917" height="907" alt="image" src="https://github.com/user-attachments/assets/0a7e82fc-f45f-4c8a-a95a-75820e4a13c6" />
<img width="1912" height="821" alt="image" src="https://github.com/user-attachments/assets/98f0edf5-f40a-4123-a1ac-9454e70bd93b" />
<img width="1917" height="712" alt="image" src="https://github.com/user-attachments/assets/844103bc-98aa-4c7b-9b0e-67e39e09b0c3" />
<img width="1917" height="902" alt="image" src="https://github.com/user-attachments/assets/73326946-0abd-4c51-af47-15c9acbdeedc" />

Plateforme de gestion foncière : parcelles géoréférencées, environnements (réseaux et risques)
et comptes utilisateurs. Monorepo React + Node/Express + PostgreSQL/PostGIS.

```
frontend/   React 19 + Vite + Tailwind v4 (carte Leaflet)
backend/    API Express (ESM), routes auto-chargées depuis src/routes/*Routes.js
db/         schema.sql, admin_schema.sql (PostgreSQL + PostGIS)
db/admin/   extrait versionné des limites administratives (Analamanga, Itasy)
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
| `DB_SSL` | – | `true` pour activer TLS |
| `PUBLIC_API_URL` | – | URL publique de l'API (logs de démarrage, `servers[]` de Swagger UI), ex. `https://api.tany.mg` ; sinon URL relative à la page |
| `JWT_SECRET` | – | secret HS256 de signature des jetons ; **obligatoire** pour `POST /api/auth/login` |
| `JWT_EXPIRES_IN` | `7d` | durée de vie du jeton (format `jsonwebtoken` : `15m`, `12h`, `7d`…) |
| `NOMINATIM_BASE_URL` | `https://nominatim.openstreetmap.org` | instance Nominatim interrogée par `/api/geocode/search` |
| `NOMINATIM_USER_AGENT` | `TanyMG/1.0 (…)` | `User-Agent` descriptif exigé par Nominatim |
| `NOMINATIM_EMAIL` | – | contact transmis à Nominatim (facultatif) |
| `NOMINATIM_MIN_INTERVAL_MS` | `1000` | débit maximal vers Nominatim (1 req/s) |
| `NOMINATIM_CACHE_TTL_MS` | `300000` | durée de vie du cache mémoire |
| `NOMINATIM_MAX_QUEUE_WAIT_MS` | `3000` | au-delà, réponse `429` + `Retry-After` |
| `NOMINATIM_TIMEOUT_MS` | `8000` | délai maximal d'un appel HTTP |

`backend/.env` n'est pas versionné : copiez [`backend/.env.example`](backend/.env.example)
vers `backend/.env` puis adaptez les valeurs.

### Base de données

```bash
cd backend
node scripts/init-db.js
```

Le script crée la base si elle manque, applique `db/schema.sql`, importe les limites
administratives (`db/admin_schema.sql`) puis insère un jeu de démonstration
(`backend/scripts/seed-demo.js`). **Il est destructif** : il recrée les tables et perd les
données existantes.

Les limites administratives (régions d'Analamanga `MG11` et d'Itasy `MG13`, leurs 190 communes
et 2 216 fokontany) peuvent être (re)chargées seules, sans détruire les données :

```bash
cd backend
npm run seed:admin    # idempotent : met à jour les géométries existantes
```

Le jeu de données versionné est `db/admin/analamanga-itasy.geojson.gz` (~3,5 Mo), extrait
des fichiers OCHA/HDX. Le dossier brut `db/mdg_admin_boundaries.geojson/` n'est pas versionné ;
pour reconstruire l'extrait : `npm run build:admin` (voir `backend/scripts/build-admin-dataset.js`).

Données de démonstration disponibles pour les tests :

| Ressource | Valeur |
|---|---|
| Parcelle | `PARC-TEST-001` (hors Madagascar), `PARC-TEST-002` (Ivandry, Analamanga, statut `reserve`) |
| Parcelle Vontovorona | `PARC-VONTO-001` (vendu, certificat foncier, plan existant, 1 km²), `PARC-VONTO-002` (disponible, titre, GNSS, 10 km²), `PARC-VONTO-003` (réservé, non-titre, digitalisation, 20 km²) |
| Environnement | `Route principale`, `Réseau électrique`, `Point d'eau`, `Zone inondable`, `Zone d'érosion` (les 5 types, 2 catégories et 3 niveaux) |
| Statut | `disponible`, `reserve`, `vendu` |
| Comptes | `vendeur.test@`, `acheteur.test@`, `admin.test@`, `geometre.test@` (tous `@tany.mg`) / `password` |
| Zones | Analamanga `MG11` (Vontovorona : commune `MG11117312`, fokontany `MG11117312005`), Itasy `MG13` ; Ivandry : commune `MG11122001`, fokontany `MG11122001006` |

Les parcelles Vontovorona sont générées en carrés métriques (EPSG:29702) de 1, 10 et 20 km²,
alignés au nord du village pour rester dans Analamanga.

Pour réappliquer uniquement les données de démonstration (sans recréer la base ni réimporter les limites administratives) :

```bash
cd backend
npm run seed:demo    # idempotent : ignore les lignes déjà présentes
```

Le relevé Imeritsiatosika (10 parcelles dans `db/terrain-imertsiatosika.geojson`) s'importe
séparément, sur le compte `0344980505` :

```bash
cd backend
npm run seed:imertsiatosika   # idempotent : PARC-IMERI-001 à PARC-IMERI-010
```

Équivalent en SQL pur (depuis la racine) :

```bash
psql -U postgres -d tany_mg -f db/seed-imertsiatosika.sql
```

### Lancement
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
| `/api/parcelle/list` | `GET` | liste paginée sans géométrie : région, commune, fokontany et statut joints |
| `/api/environnement` | idem | `nom_environnement` unique, énumérations `categorie`/`type`/`niveau` |
| `/api/statut` | idem | clé `code_statut`, couleur `#RRGGBB` |
| `/api/fournir` | idem, clé composite | `/api/fournir/{numero_parcelle}/{numero_environnement}` |
| `/api/user` | idem | **stub** : aucune persistance (voir Limites) |
| `/api/auth` | `POST /login`, `GET /me` | connexion par **numéro de téléphone** + mot de passe bcrypt, jeton JWT ; `/me` exige `Authorization: Bearer <token>` |
| `/api/geocode` | `GET /search`, `GET /suggestions` | `/search` interroge Nominatim ; `/suggestions` reste local (PostGIS) |

Sur les listes de `parcelle`, `environnement` et `statut`, deux paramètres de tri sont acceptés :
`?orderBy=<colonne>&orderDir=asc|desc`. Une colonne non autorisée retombe sur la clé
primaire de la ressource.
Il n'y a **pas de pagination** sur les listes CRUD, sauf `GET /api/parcelle/list`, qui accepte
`page` (défaut 1) et `limit` (défaut 10, maximum 50) et renvoie un objet `meta`
(`page`, `limit`, `total`, `totalPages`).

`/api/parcelle` accepte en plus des filtres cumulables : `region`, `commune`, `fokontany`,
`statut`, `statut_juridique`, `reseau` et `distance_max` (mètres). Les zones administratives
acceptent un **code** (`MG11`, `MG11122001`, `MG11122001006`) ou un **nom** ; un nom n'est
accepté que s'il désigne une seule zone, sinon la réponse est un `400` listant les `candidates`.
Le test spatial est `ST_Intersects` : une parcelle à cheval sur deux communes apparaît
volontairement dans les résultats des deux communes.

`GET /api/parcelle/list` reprend les mêmes filtres et le même tri, sans renvoyer la géométrie.
Chaque ligne contient `numero_parcelle`, `region`, `commune`, `fokontany`, `prix_parcelle`,
`superficie_calculee_parcelle` et le statut de vente (`code_statut`, `libelle_statut`,
`couleur_statut`). Quand une parcelle chevauche plusieurs zones administratives, la zone qui
couvre la plus grande surface est retenue. Hors zones seedées, la localisation vaut `null`.

### Authentification

`POST /api/auth/login` attend `{ "numero": "<numéro de téléphone>", "password": "<mot de passe>" }`
et renvoie `{ message, data: { token, compte } }`. Le jeton est un JWT HS256 à envoyer
dans `Authorization: Bearer <token>` ; `GET /api/auth/me` renvoie alors le compte courant.

```bash
curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"numero": "0344980505", "password": "password"}'

curl -s http://localhost:3000/api/auth/me -H "Authorization: Bearer <token>"
```

L'identifiant est le **numéro de téléphone** (`compte.telephone_compte`, 10 chiffres
commençant par 0) ; les espaces envoyés sont ignorés. Les comptes de démo utilisent
`0344980505` (vendeur), `0344980506` (acheteur), `0344980507` (admin) et `0344980508`
(géomètre). Un numéro inconnu et un mot de passe faux renvoient le même `401`.

Sur une base existante, la migration renomme `email_compte` et applique ces numéros :

```bash
cd backend
npm run migrate:telephone
```

Les mots de passe sont stockés en bcrypt (`compte.password_compte`). Pour aligner une base
existante (hash des valeurs encore en clair, ou réinitialisation globale) :

```bash
cd backend
npm run passwords:hash                # hache les valeurs en clair, laisse les hashes intacts
npm run passwords:hash -- --reset     # force password sur tous les comptes
npm run passwords:hash -- --dry-run   # simulation, rollback en fin de script
```

### Géocodage et suggestions

- `/api/geocode/search` interroge Nominatim, restreint à Madagascar (`countrycodes=mg`).
  Avec `region` et/ou `commune`, la bbox de la zone est envoyée en `viewbox` + `bounded=1`,
  les résultats sont sur-échantillonnés (2×`limit`) puis filtrés par un test PostGIS exact
  (`ST_Contains`) avant d'être tronqués. La réponse contient
  `attribution: "© OpenStreetMap contributors"`.
- `/api/geocode/suggestions` sert l'autocomplétion **uniquement** depuis PostGIS
  (`unaccent` + `pg_trgm` sur les régions, communes et fokontany seedés).
  **Règle** : l'instance publique de Nominatim interdit l'autocomplétion, cet endpoint ne doit
  jamais l'appeler.
- Côté serveur, les appels Nominatim sont protégés par un `User-Agent` descriptif, un cache
  mémoire, un débit maximal d'une requête par seconde, une déduplication des requêtes
  identiques en vol et un `429` + `Retry-After` lorsque la file d'attente dépasse ~3 s.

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
- Seule `GET /api/auth/me` passe par `requireAuth` : les autres routes (parcelles, ventes, comptes)
  ne sont pas encore protégées par le jeton.
- Les violations de contraintes (doublon, clé étrangère) remontent en `500` : aucun `409`/`422` n'est géré.
- Pas de pagination sur les listes CRUD ; seule `GET /api/parcelle/list` est paginée. Les listes acceptent le tri et, pour `/api/parcelle`, les filtres documentés ci-dessus.
- Les suggestions et les filtres administratifs ne couvrent que les régions seedées
  (Analamanga `MG11`, Itasy `MG13`) : une zone hors de ces deux régions renvoie `400`.
- Le montage des routes dans `backend/src/index.js` est asynchrone (`forEach` + `async`) : après le
  démarrage, les tout premiers appels peuvent recevoir un `404` pendant quelques millisecondes.
  `npm run smoke` attend que le serveur réponde avant de commencer.
