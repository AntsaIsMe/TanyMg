# Graph Report - tanyMG  (2026-11-07)

## Corpus Check
- 152 files · ~65,126 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 7, .css 2, .example 1)

## Summary
- 887 nodes · 1870 edges · 47 communities (37 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- venteController.js
- ParcellesPage.jsx
- geocodeService.js
- frontend/package.json
- OSMMap.jsx
- Coloration des parcelles sur la carte
- client.js
- backend/package.json
- migrate-roles.js
- scripts
- backend/backend/scripts/seed-demo.js
- hash-passwords.js
- smoke-test.js
- backend/scripts/seed-demo.js
- dotenv
- territoireController.js
- index.js
- authController.js
- build-admin-dataset.js
- seed-admin.js
- Nodibranch (`nb`)
- adminAreaResolver.js
- components.js
- backend/package.json
- React + Vite
- compteUpload.js
- AuthProvider.jsx
- nominatimClient.js
- seed-imertsiatosika.js
- parcelleController.js
- db.js
- venteUpload.js
- signupService.js
- fournirController.js
- useTerritoire.js
- express
- migrate-telephone.js

## God Nodes (most connected - your core abstractions)
1. `react` - 33 edges
2. `requestData()` - 27 edges
3. `create()` - 19 edges
4. `dotenv` - 18 edges
5. `react-router-dom` - 18 edges
6. `scripts` - 17 edges
7. `lucide-react` - 17 edges
8. `registerCompte()` - 15 edges
9. `VenteError` - 15 edges
10. `OSMMap()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Limites connues` --references--> `requireAuth()`  [INFERRED]
  README.md → backend/src/middlewares/authMiddleware.js
- `Atomic commits` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Message format` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Type chooser` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Backend` --references--> `seedAdmin()`  [INFERRED]
  AGENTS.md → backend/scripts/seed-admin.js

## Import Cycles
- None detected.

## Communities (47 total, 10 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.10
Nodes (46): computeAreas(), create(), DOCUMENT_TYPES, enumValue(), fileFor(), getAll(), getDocument(), getOne() (+38 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.11
Nodes (31): ParcelleDetailView(), addDetail(), BASE_STYLE, createPopupContent(), ParcelleLayer(), styleFeature(), styleSelected(), FilterCombobox() (+23 more)

### Community 2 - "geocodeService.js"
Cohesion: 0.10
Nodes (28): buildPath(), getPlaceSuggestions(), searchPlaces(), AREA_LABELS, SearchBox(), SearchSkeleton(), badgeClass(), LEVEL_LABELS (+20 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.07
Nodes (40): dependencies, leaflet@^1.9.4, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-leaflet@^5.0.0, react-router-dom@^7.18.5, tailwindcss@^4.3.3 (+32 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.14
Nodes (19): FitToParcelles(), MAX_FIT_DISTANCE_M, MIN_FOCUS_ZOOM, selectNearbyFeatures(), MapController(), MapNotice(), AREA_LEVELS, LAYERS (+11 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.07
Nodes (26): Cas d'erreur à connaître, curl (bash, macOS, Linux, Git Bash, WSL), Géocodage et filtres de parcelles, Pièges fréquents, TanyMG API — tester les routes en ligne de commande, Voir le code HTTP et les en-têtes, Vérification globale en une commande, Windows PowerShell (+18 more)

### Community 6 - "client.js"
Cohesion: 0.09
Nodes (33): ApiError, readErrorMessage(), requestBlob(), requestJson(), requestPage(), appendFilters(), buildQuery(), FILTER_KEYS (+25 more)

### Community 7 - "backend/package.json"
Cohesion: 0.15
Nodes (13): dependencies, adm-zip@^0.6.1, cors@^2.8.5, node-unrar-js@^2.0.2, nodibranch@^1.1.3, swagger-jsdoc@^6.3.0, swagger-ui-express@^5.0.1, adm-zip (+5 more)

### Community 8 - "migrate-roles.js"
Cohesion: 0.32
Nodes (6): backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES

### Community 9 - "scripts"
Cohesion: 0.12
Nodes (17): scripts, build:admin, dev, init-db, migrate:cin-numero, migrate:invitation, migrate:roles, migrate:telephone (+9 more)

### Community 10 - "backend/backend/scripts/seed-demo.js"
Cohesion: 0.20
Nodes (14): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+6 more)

### Community 11 - "hash-passwords.js"
Cohesion: 0.33
Nodes (7): backendRoot, clientConfig(), __dirname, hashPasswords(), main(), needsReset(), readOptions()

### Community 12 - "smoke-test.js"
Cohesion: 0.19
Nodes (18): assert(), BASE_URL, call(), check(), cleanup(), created, expectBbox(), expectStatus() (+10 more)

### Community 13 - "backend/scripts/seed-demo.js"
Cohesion: 0.20
Nodes (14): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+6 more)

### Community 14 - "dotenv"
Cohesion: 0.13
Nodes (19): pg@^8.23.1, applySqlFile(), splitSqlStatements(), backendRoot, clientConfig(), dbRoot, __dirname, main() (+11 more)

### Community 15 - "territoireController.js"
Cohesion: 0.52
Nodes (6): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), listAdminAreas()

### Community 16 - "index.js"
Cohesion: 0.17
Nodes (12): dotenv@^16.6.1, components, definition, __dirname, swaggerSpec, app, BASE_URL, __dirname (+4 more)

### Community 17 - "authController.js"
Cohesion: 0.06
Nodes (67): bcrypt@^6.0.0, BACKEND_ROOT, COMPTES_UPLOADS_ROOT, configuredRoot, __dirname, resolveUploadPath(), toRelativePath(), UPLOADS_ROOT (+59 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.13
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.16
Nodes (17): backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData(), backendRoot, clientConfig() (+9 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 21 - "adminAreaResolver.js"
Cohesion: 0.23
Nodes (15): ADMIN_LEVELS, AdminAreaError, CODE_COLUMN, configFor(), findByCode(), findByName(), findByNameUnaccented(), GEOM_COLUMN (+7 more)

### Community 22 - "components.js"
Cohesion: 0.17
Nodes (9): compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry, parcelle (+1 more)

### Community 23 - "backend/package.json"
Cohesion: 0.18
Nodes (11): jsonwebtoken@^9.0.3, morgan@^1.10.0, devDependencies, nodemon@^3.1.0, main, name, type, version (+3 more)

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 25 - "compteUpload.js"
Cohesion: 0.09
Nodes (19): antislop, Backend, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure (+11 more)

### Community 26 - "AuthProvider.jsx"
Cohesion: 0.29
Nodes (7): App(), AuthContext, AuthProvider(), clearStoredSession(), readStoredSession(), writeStoredSession(), router

### Community 27 - "nominatimClient.js"
Cohesion: 0.11
Nodes (30): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+22 more)

### Community 28 - "seed-imertsiatosika.js"
Cohesion: 0.27
Nodes (8): backendRoot, clientConfig(), dbRoot, __dirname, GEOJSON_PATH, main(), ownerId(), seedImertsiatosika()

### Community 29 - "parcelleController.js"
Cohesion: 0.17
Nodes (18): create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError(), update() (+10 more)

### Community 40 - "db.js"
Cohesion: 0.12
Nodes (3): pool, ALLOWED_ORDER_COLUMNS, ALLOWED_ORDER_COLUMNS

### Community 41 - "venteUpload.js"
Cohesion: 0.18
Nodes (11): multer@^1.4.5-lts.1, DOCUMENT_EXTENSIONS, DOCUMENT_FIELDS, fields, MAX_VENTE_FILE_SIZE, runVenteUpload(), storage, TERRAIN_EXTENSIONS (+3 more)

### Community 42 - "signupService.js"
Cohesion: 0.06
Nodes (76): getCinBlob(), getCompteById(), getMe(), listPendingComptes(), login(), register(), registerAdmin(), setCompteVerifie() (+68 more)

### Community 43 - "fournirController.js"
Cohesion: 0.25
Nodes (3): checkExists(), create(), router

### Community 44 - "useTerritoire.js"
Cohesion: 0.36
Nodes (10): buildPath(), getCommunes(), getFokontany(), getRegions(), INITIAL_STATE, useAreaList(), useTerritoire(), listCommunes() (+2 more)

### Community 45 - "express"
Cohesion: 0.17
Nodes (7): express@^4.19.2, router, router, router, router, router, express

### Community 46 - "migrate-telephone.js"
Cohesion: 0.38
Nodes (6): backendRoot, clientConfig(), columnExists(), DEMO_PHONES, __dirname, main()

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `nominatimClient.js`?**
  _High betweenness centrality (0.458) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09714285714285714 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `nominatimClient.js` to `geocodeService.js`?**
  _High betweenness centrality (0.450) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10887949260042283 - nodes in this community are weakly interconnected._
- **Should `geocodeService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10084033613445378 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0664451827242525 - nodes in this community are weakly interconnected._
- **Should `OSMMap.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13675213675213677 - nodes in this community are weakly interconnected._