# Graph Report - tanyMG  (2026-11-06)

## Corpus Check
- 129 files · ~55,644 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 7, .css 2, .example 1)

## Summary
- 752 nodes · 1427 edges · 44 communities (32 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fd7db7fa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- venteController.js
- ParcellesPage.jsx
- requestData
- frontend/package.json
- OSMMap.jsx
- Coloration des parcelles sur la carte
- seed-imertsiatosika.js
- backend/package.json
- adminAreaResolver.js
- geocodeService.js
- backend/backend/scripts/seed-demo.js
- hash-passwords.js
- smoke-test.js
- backend/scripts/seed-demo.js
- venteUpload.js
- fournirController.js
- index.js
- venteStorage.js
- build-admin-dataset.js
- seed-admin.js
- Nodibranch (`nb`)
- express
- components.js
- init-db.js
- React + Vite
- environnementController.js
- statutController.js
- parcelleController.js
- userController.js
- authController.js
- scripts
- compteUpload.js
- migrate-roles.js
- migrate-telephone.js

## God Nodes (most connected - your core abstractions)
1. `react` - 23 edges
2. `create()` - 19 edges
3. `requestData()` - 18 edges
4. `dotenv` - 16 edges
5. `VenteError` - 15 edges
6. `OSMMap()` - 15 edges
7. `scripts` - 15 edges
8. `ParcellesPage()` - 14 edges
9. `react-router-dom` - 14 edges
10. `express` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Limites connues` --references--> `requireAuth()`  [INFERRED]
  README.md → backend/src/middlewares/authMiddleware.js
- `Atomic commits` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Message format` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Type chooser` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Backend` --references--> `requireAuth()`  [INFERRED]
  AGENTS.md → backend/src/middlewares/authMiddleware.js

## Import Cycles
- None detected.

## Communities (44 total, 12 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.10
Nodes (44): computeAreas(), create(), DOCUMENT_TYPES, enumValue(), fileFor(), getAll(), getDocument(), getOne() (+36 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.08
Nodes (40): useAuth(), ParcelleDetailView(), FilterCombobox(), normalize(), LocationValue(), ParcelleFilters(), ParcelleListCards(), ParcelleListEmpty() (+32 more)

### Community 2 - "requestData"
Cohesion: 0.08
Nodes (40): getMe(), login(), ApiError, readErrorMessage(), requestData(), requestJson(), requestPage(), appendFilters() (+32 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.07
Nodes (40): dependencies, leaflet@^1.9.4, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-leaflet@^5.0.0, react-router-dom@^7.18.5, tailwindcss@^4.3.3 (+32 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.08
Nodes (35): App(), AuthContext, AuthProvider(), clearStoredSession(), readStoredSession(), writeStoredSession(), FitToParcelles(), MAX_FIT_DISTANCE_M (+27 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.07
Nodes (26): Cas d'erreur à connaître, curl (bash, macOS, Linux, Git Bash, WSL), Géocodage et filtres de parcelles, Pièges fréquents, TanyMG API — tester les routes en ligne de commande, Voir le code HTTP et les en-têtes, Vérification globale en une commande, Windows PowerShell (+18 more)

### Community 6 - "seed-imertsiatosika.js"
Cohesion: 0.27
Nodes (8): backendRoot, clientConfig(), dbRoot, __dirname, GEOJSON_PATH, main(), ownerId(), seedImertsiatosika()

### Community 7 - "backend/package.json"
Cohesion: 0.10
Nodes (26): dependencies, adm-zip@^0.6.1, bcrypt@^6.0.0, cors@^2.8.5, morgan@^1.10.0, multer@^1.4.5-lts.1, node-unrar-js@^2.0.2, nodibranch@^1.1.3 (+18 more)

### Community 8 - "adminAreaResolver.js"
Cohesion: 0.06
Nodes (53): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), firstString() (+45 more)

### Community 9 - "geocodeService.js"
Cohesion: 0.10
Nodes (28): buildPath(), getPlaceSuggestions(), searchPlaces(), AREA_LABELS, SearchBox(), SearchSkeleton(), badgeClass(), LEVEL_LABELS (+20 more)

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

### Community 14 - "venteUpload.js"
Cohesion: 0.22
Nodes (9): DOCUMENT_EXTENSIONS, DOCUMENT_FIELDS, fields, MAX_VENTE_FILE_SIZE, runVenteUpload(), storage, TERRAIN_EXTENSIONS, upload (+1 more)

### Community 15 - "fournirController.js"
Cohesion: 0.25
Nodes (3): checkExists(), create(), router

### Community 16 - "index.js"
Cohesion: 0.17
Nodes (12): dotenv@^16.6.1, components, definition, __dirname, swaggerSpec, app, BASE_URL, __dirname (+4 more)

### Community 17 - "venteStorage.js"
Cohesion: 0.14
Nodes (18): BACKEND_ROOT, COMPTES_UPLOADS_ROOT, configuredRoot, __dirname, resolveUploadPath(), toRelativePath(), UPLOADS_ROOT, ALLOWED_EXTENSIONS (+10 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.14
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.08
Nodes (26): antislop, Backend, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure (+18 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 21 - "express"
Cohesion: 0.20
Nodes (6): express@^4.19.2, router, router, router, router, express

### Community 22 - "components.js"
Cohesion: 0.17
Nodes (9): compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry, parcelle (+1 more)

### Community 23 - "init-db.js"
Cohesion: 0.28
Nodes (8): pg@^8.23.1, backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData(), pg

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 27 - "parcelleController.js"
Cohesion: 0.19
Nodes (16): create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError(), update() (+8 more)

### Community 28 - "userController.js"
Cohesion: 0.30
Nodes (10): create(), discardSavedFiles(), getAccountWithRole(), getOne(), parseBoolean(), remove(), saveCinFiles(), update() (+2 more)

### Community 29 - "authController.js"
Cohesion: 0.25
Nodes (11): jsonwebtoken@^9.0.3, AuthError, login(), me(), readPassword(), readTelephone(), sendAuthError(), signToken() (+3 more)

### Community 40 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build:admin, dev, init-db, migrate:roles, migrate:telephone, migrate:vente, nb (+7 more)

### Community 41 - "compteUpload.js"
Cohesion: 0.24
Nodes (8): ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, CIN_FIELDS, fields, MAX_CIN_FILE_SIZE, runCompteUpload(), upload, router

### Community 42 - "migrate-roles.js"
Cohesion: 0.32
Nodes (6): backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES

### Community 43 - "migrate-telephone.js"
Cohesion: 0.32
Nodes (6): backendRoot, clientConfig(), columnExists(), DEMO_PHONES, __dirname, main()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `adminAreaResolver.js`?**
  _High betweenness centrality (0.431) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10195035460992907 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `adminAreaResolver.js` to `geocodeService.js`?**
  _High betweenness centrality (0.424) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07740384615384616 - nodes in this community are weakly interconnected._
- **Should `requestData` be split into smaller, more focused modules?**
  _Cohesion score 0.08282828282828283 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0664451827242525 - nodes in this community are weakly interconnected._
- **Should `OSMMap.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07908163265306123 - nodes in this community are weakly interconnected._