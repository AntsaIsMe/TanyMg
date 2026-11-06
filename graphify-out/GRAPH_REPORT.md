# Graph Report - tanyMG  (2026-11-06)

## Corpus Check
- 142 files · ~59,642 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 7, .css 2, .example 1)

## Summary
- 810 nodes · 1582 edges · 43 communities (31 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d9a87056`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- venteController.js
- ParcellesPage.jsx
- requestData
- frontend/package.json
- OSMMap.jsx
- Coloration des parcelles sur la carte
- index.jsx
- backend/package.json
- nominatimClient.js
- geocodeService.js
- backend/backend/scripts/seed-demo.js
- hash-passwords.js
- smoke-test.js
- backend/scripts/seed-demo.js
- dotenv
- territoireController.js
- index.js
- compteStorage.js
- build-admin-dataset.js
- seed-admin.js
- Nodibranch (`nb`)
- authMiddleware.js
- components.js
- init-db.js
- React + Vite
- pg
- parcelleController.js
- authController.js
- scripts
- express
- signupService.js
- adminAreaResolver.js
- geocodeController.js

## God Nodes (most connected - your core abstractions)
1. `react` - 26 edges
2. `create()` - 19 edges
3. `requestData()` - 19 edges
4. `dotenv` - 16 edges
5. `VenteError` - 15 edges
6. `OSMMap()` - 15 edges
7. `scripts` - 15 edges
8. `react-router-dom` - 14 edges
9. `ParcellesPage()` - 13 edges
10. `registerCompte()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Atomic commits` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Message format` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Type chooser` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Backend` --references--> `seedAdmin()`  [INFERRED]
  AGENTS.md → backend/scripts/seed-admin.js
- `3. SearchBox Integration` --references--> `suggestions()`  [INFERRED]
  frontend/src/plans/search-suggestions.md → backend/src/controllers/geocodeController.js

## Import Cycles
- None detected.

## Communities (43 total, 12 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.10
Nodes (46): computeAreas(), create(), DOCUMENT_TYPES, enumValue(), fileFor(), getAll(), getDocument(), getOne() (+38 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.09
Nodes (36): getStatuts(), ParcelleDetailView(), FilterCombobox(), normalize(), LocationValue(), ParcelleFilters(), ParcelleListCards(), ParcelleListEmpty() (+28 more)

### Community 2 - "requestData"
Cohesion: 0.11
Nodes (30): getMe(), login(), register(), ApiError, readErrorMessage(), requestData(), requestJson(), requestPage() (+22 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.07
Nodes (40): dependencies, leaflet@^1.9.4, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-leaflet@^5.0.0, react-router-dom@^7.18.5, tailwindcss@^4.3.3 (+32 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.11
Nodes (28): FitToParcelles(), MAX_FIT_DISTANCE_M, MIN_FOCUS_ZOOM, selectNearbyFeatures(), MapController(), MapNotice(), AREA_LEVELS, LAYERS (+20 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.05
Nodes (35): antislop, Backend, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure (+27 more)

### Community 6 - "index.jsx"
Cohesion: 0.10
Nodes (18): App(), AuthContext, useAuth(), AuthProvider(), clearStoredSession(), readStoredSession(), writeStoredSession(), BackButton() (+10 more)

### Community 7 - "backend/package.json"
Cohesion: 0.10
Nodes (25): dependencies, adm-zip@^0.6.1, cors@^2.8.5, dotenv@^16.6.1, morgan@^1.10.0, multer@^1.4.5-lts.1, node-unrar-js@^2.0.2, nodibranch@^1.1.3 (+17 more)

### Community 8 - "nominatimClient.js"
Cohesion: 0.13
Nodes (19): ATTRIBUTION, BASE_URL, buildUrl(), cache, CACHE_MAX_ENTRIES, CACHE_TTL_MS, fetchJson(), inFlight (+11 more)

### Community 9 - "geocodeService.js"
Cohesion: 0.10
Nodes (28): buildPath(), getPlaceSuggestions(), searchPlaces(), AREA_LABELS, SearchBox(), SearchSkeleton(), badgeClass(), LEVEL_LABELS (+20 more)

### Community 10 - "backend/backend/scripts/seed-demo.js"
Cohesion: 0.20
Nodes (14): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+6 more)

### Community 11 - "hash-passwords.js"
Cohesion: 0.39
Nodes (7): backendRoot, clientConfig(), __dirname, hashPasswords(), main(), needsReset(), readOptions()

### Community 12 - "smoke-test.js"
Cohesion: 0.19
Nodes (18): assert(), BASE_URL, call(), check(), cleanup(), created, expectBbox(), expectStatus() (+10 more)

### Community 13 - "backend/scripts/seed-demo.js"
Cohesion: 0.20
Nodes (14): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+6 more)

### Community 14 - "dotenv"
Cohesion: 0.25
Nodes (8): applySqlFile(), splitSqlStatements(), backendRoot, clientConfig(), dbRoot, __dirname, main(), dotenv

### Community 15 - "territoireController.js"
Cohesion: 0.52
Nodes (6): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), listAdminAreas()

### Community 16 - "index.js"
Cohesion: 0.20
Nodes (10): components, definition, __dirname, swaggerSpec, app, BASE_URL, __dirname, routesDir (+2 more)

### Community 17 - "compteStorage.js"
Cohesion: 0.07
Nodes (29): backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES, backendRoot, clientConfig() (+21 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.13
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.24
Nodes (11): backendRoot, clientConfig(), DATASET_PATH, __dirname, GEOM(), main(), readDataset(), repoRoot (+3 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 22 - "components.js"
Cohesion: 0.17
Nodes (9): compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry, parcelle (+1 more)

### Community 23 - "init-db.js"
Cohesion: 0.32
Nodes (6): backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData()

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 27 - "parcelleController.js"
Cohesion: 0.15
Nodes (17): pool, create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError() (+9 more)

### Community 28 - "authController.js"
Cohesion: 0.07
Nodes (47): bcrypt@^6.0.0, BACKEND_ROOT, COMPTES_UPLOADS_ROOT, configuredRoot, __dirname, resolveUploadPath(), toRelativePath(), UPLOADS_ROOT (+39 more)

### Community 40 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build:admin, dev, init-db, migrate:roles, migrate:telephone, migrate:vente, nb (+7 more)

### Community 41 - "express"
Cohesion: 0.05
Nodes (21): express@^4.19.2, ALLOWED_ORDER_COLUMNS, checkExists(), create(), ALLOWED_ORDER_COLUMNS, ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, CIN_FIELDS (+13 more)

### Community 42 - "signupService.js"
Cohesion: 0.11
Nodes (33): AuthLayout(), FileField(), FormAlert(), TONES, FormField(), INPUT_BASE, inputBorderClass(), PasswordField() (+25 more)

### Community 43 - "adminAreaResolver.js"
Cohesion: 0.23
Nodes (15): ADMIN_LEVELS, AdminAreaError, CODE_COLUMN, configFor(), findByCode(), findByName(), findByNameUnaccented(), GEOM_COLUMN (+7 more)

### Community 44 - "geocodeController.js"
Cohesion: 0.27
Nodes (13): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+5 more)

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `geocodeController.js`?**
  _High betweenness centrality (0.450) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09714285714285714 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `geocodeController.js` to `geocodeService.js`?**
  _High betweenness centrality (0.442) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09224318658280922 - nodes in this community are weakly interconnected._
- **Should `requestData` be split into smaller, more focused modules?**
  _Cohesion score 0.11336032388663968 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0664451827242525 - nodes in this community are weakly interconnected._
- **Should `OSMMap.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._