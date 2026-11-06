# Graph Report - tanyMG  (2026-11-06)

## Corpus Check
- 142 files · ~59,148 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 7, .css 2, .example 1)

## Summary
- 801 nodes · 1566 edges · 51 communities (38 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4d8cc9da`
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
- venteUpload.js
- fournirController.js
- index.js
- compteStorage.js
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
- authController.js
- authMiddleware.js
- scripts
- compteUpload.js
- RegisterPage.jsx
- adminAreaResolver.js
- geocodeController.js
- pg
- dependencies
- territoireController.js
- FitToParcelles.jsx
- vite.config.js
- scripts

## God Nodes (most connected - your core abstractions)
1. `react` - 26 edges
2. `requestData()` - 19 edges
3. `create()` - 19 edges
4. `dotenv` - 16 edges
5. `VenteError` - 15 edges
6. `OSMMap()` - 15 edges
7. `scripts` - 15 edges
8. `react-router-dom` - 14 edges
9. `registerCompte()` - 13 edges
10. `ParcellesPage()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Atomic commits` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Message format` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Type chooser` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Backend` --references--> `seedAdmin()`  [INFERRED]
  AGENTS.md → backend/scripts/seed-admin.js
- `Limites connues` --references--> `requireAuth()`  [INFERRED]
  README.md → backend/src/middlewares/authMiddleware.js

## Import Cycles
- None detected.

## Communities (51 total, 13 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.10
Nodes (46): computeAreas(), create(), DOCUMENT_TYPES, enumValue(), fileFor(), getAll(), getDocument(), getOne() (+38 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.11
Nodes (32): ParcelleDetailView(), addDetail(), BASE_STYLE, createPopupContent(), ParcelleLayer(), styleFeature(), styleSelected(), FilterCombobox() (+24 more)

### Community 2 - "requestData"
Cohesion: 0.08
Nodes (40): getMe(), login(), register(), ApiError, readErrorMessage(), requestData(), requestJson(), requestPage() (+32 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.15
Nodes (19): devDependencies, eslint@^10.13.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.7, globals@^17.13.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+11 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.14
Nodes (18): react@^19.3.1, MapController(), MapNotice(), AREA_LEVELS, LAYERS, OSMMap(), toBoundsTarget(), toFocusTarget() (+10 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.05
Nodes (35): antislop, Backend, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure (+27 more)

### Community 6 - "index.jsx"
Cohesion: 0.10
Nodes (18): App(), AuthContext, useAuth(), AuthProvider(), clearStoredSession(), readStoredSession(), writeStoredSession(), BackButton() (+10 more)

### Community 7 - "backend/package.json"
Cohesion: 0.12
Nodes (22): dependencies, adm-zip@^0.6.1, cors@^2.8.5, morgan@^1.10.0, node-unrar-js@^2.0.2, nodibranch@^1.1.3, swagger-jsdoc@^6.3.0, swagger-ui-express@^5.0.1 (+14 more)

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
Cohesion: 0.33
Nodes (7): backendRoot, clientConfig(), __dirname, hashPasswords(), main(), needsReset(), readOptions()

### Community 12 - "smoke-test.js"
Cohesion: 0.19
Nodes (18): assert(), BASE_URL, call(), check(), cleanup(), created, expectBbox(), expectStatus() (+10 more)

### Community 13 - "backend/scripts/seed-demo.js"
Cohesion: 0.20
Nodes (14): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+6 more)

### Community 14 - "venteUpload.js"
Cohesion: 0.18
Nodes (11): multer@^1.4.5-lts.1, DOCUMENT_EXTENSIONS, DOCUMENT_FIELDS, fields, MAX_VENTE_FILE_SIZE, runVenteUpload(), storage, TERRAIN_EXTENSIONS (+3 more)

### Community 15 - "fournirController.js"
Cohesion: 0.25
Nodes (3): checkExists(), create(), router

### Community 16 - "index.js"
Cohesion: 0.17
Nodes (12): dotenv@^16.6.1, components, definition, __dirname, swaggerSpec, app, BASE_URL, __dirname (+4 more)

### Community 17 - "compteStorage.js"
Cohesion: 0.07
Nodes (36): backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES, backendRoot, clientConfig() (+28 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.14
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.18
Nodes (13): applySqlFile(), splitSqlStatements(), backendRoot, clientConfig(), DATASET_PATH, __dirname, GEOM(), main() (+5 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 21 - "express"
Cohesion: 0.25
Nodes (5): express@^4.19.2, router, router, router, express

### Community 22 - "components.js"
Cohesion: 0.17
Nodes (9): compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry, parcelle (+1 more)

### Community 23 - "init-db.js"
Cohesion: 0.38
Nodes (6): backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData()

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 27 - "parcelleController.js"
Cohesion: 0.15
Nodes (17): pool, create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError() (+9 more)

### Community 28 - "authController.js"
Cohesion: 0.12
Nodes (31): bcrypt@^6.0.0, AuthError, login(), me(), PUBLIC_REGISTRATION_ROLES, readPassword(), readTelephone(), register() (+23 more)

### Community 40 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build:admin, dev, init-db, migrate:roles, migrate:telephone, migrate:vente, nb (+7 more)

### Community 41 - "compteUpload.js"
Cohesion: 0.21
Nodes (9): ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, CIN_FIELDS, fields, MAX_CIN_FILE_SIZE, runCompteUpload(), upload, router (+1 more)

### Community 42 - "RegisterPage.jsx"
Cohesion: 0.15
Nodes (24): AuthLayout(), FileField(), FormAlert(), TONES, FormField(), INPUT_BASE, inputBorderClass(), PasswordField() (+16 more)

### Community 43 - "adminAreaResolver.js"
Cohesion: 0.23
Nodes (15): ADMIN_LEVELS, AdminAreaError, CODE_COLUMN, configFor(), findByCode(), findByName(), findByNameUnaccented(), GEOM_COLUMN (+7 more)

### Community 44 - "geocodeController.js"
Cohesion: 0.27
Nodes (13): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+5 more)

### Community 45 - "pg"
Cohesion: 0.29
Nodes (7): pg@^8.23.1, backendRoot, clientConfig(), dbRoot, __dirname, main(), pg

### Community 46 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, lucide-react@^1.65.0, react-dom@^19.3.1, react-leaflet@^5.0.0, react-router-dom@^7.18.5, tailwindcss@^4.3.3, react-dom, tailwindcss

### Community 47 - "territoireController.js"
Cohesion: 0.52
Nodes (6): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), listAdminAreas()

### Community 48 - "FitToParcelles.jsx"
Cohesion: 0.33
Nodes (6): leaflet@^1.9.4, FitToParcelles(), MAX_FIT_DISTANCE_M, MIN_FOCUS_ZOOM, selectNearbyFeatures(), leaflet

### Community 49 - "vite.config.js"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.3.3, vite@^8.3.5, @vitejs/plugin-react@^6.1.2, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 50 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `geocodeController.js`?**
  _High betweenness centrality (0.446) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09714285714285714 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `geocodeController.js` to `geocodeService.js`?**
  _High betweenness centrality (0.438) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10909090909090909 - nodes in this community are weakly interconnected._
- **Should `requestData` be split into smaller, more focused modules?**
  _Cohesion score 0.08282828282828283 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14761904761904762 - nodes in this community are weakly interconnected._
- **Should `OSMMap.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._