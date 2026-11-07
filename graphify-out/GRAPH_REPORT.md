# Graph Report - tanyMG  (2026-11-07)

## Corpus Check
- 178 files · ~83,285 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 8, .css 2, .example 1)

## Summary
- 999 nodes · 2202 edges · 61 communities (46 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 19 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d66cc3b6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- venteController.js
- ParcellesPage.jsx
- geocodeService.js
- frontend/package.json
- OSMMap.jsx
- Coloration des parcelles sur la carte
- useTerritoire.js
- backend/package.json
- pg
- scripts
- geocodeController.js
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
- AGENTS.md
- AuthProvider.jsx
- nominatimClient.js
- seed-imertsiatosika.js
- parcelleController.js
- environnementController.js
- venteUpload.js
- signupService.js
- fournirController.js
- compteUpload.js
- demandeController.js
- dependencies
- statutController.js
- rendezvousController.js
- FitToParcelles.jsx
- migrate-roles.js
- express
- ParcelleLayer.jsx
- scripts
- notificationController.js
- transactionController.js
- migrate-lot1.js

## God Nodes (most connected - your core abstractions)
1. `react` - 33 edges
2. `requestData()` - 27 edges
3. `DemandeHttpError` - 20 edges
4. `scripts` - 20 edges
5. `create()` - 19 edges
6. `dotenv` - 19 edges
7. `react-router-dom` - 18 edges
8. `FormAlert()` - 17 edges
9. `lucide-react` - 17 edges
10. `express` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Limites connues` --references--> `requireAuth()`  [INFERRED]
  README.md → backend/src/middlewares/authMiddleware.js
- `3. SearchBox Integration` --references--> `suggestions()`  [INFERRED]
  frontend/src/plans/search-suggestions.md → backend/src/controllers/geocodeController.js
- `Atomic commits` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Message format` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Type chooser` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js

## Import Cycles
- None detected.

## Communities (61 total, 15 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.10
Nodes (46): computeAreas(), create(), DOCUMENT_TYPES, enumValue(), fileFor(), getAll(), getDocument(), getOne() (+38 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.06
Nodes (52): appendFilters(), buildQuery(), FILTER_KEYS, getParcelleById(), getParcelleList(), getParcelles(), getStatuts(), ParcelleDetailView() (+44 more)

### Community 2 - "geocodeService.js"
Cohesion: 0.10
Nodes (28): buildPath(), getPlaceSuggestions(), searchPlaces(), AREA_LABELS, SearchBox(), SearchSkeleton(), badgeClass(), LEVEL_LABELS (+20 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.11
Nodes (25): @tailwindcss/vite@^4.3.3, devDependencies, eslint@^10.13.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.7, globals@^17.13.0, @types/react@^19.3.0 (+17 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.16
Nodes (16): MapController(), MapNotice(), AREA_LEVELS, LAYERS, OSMMap(), toBoundsTarget(), toFocusTarget(), toSelection() (+8 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.07
Nodes (26): Cas d'erreur à connaître, curl (bash, macOS, Linux, Git Bash, WSL), Géocodage et filtres de parcelles, Pièges fréquents, TanyMG API — tester les routes en ligne de commande, Voir le code HTTP et les en-têtes, Vérification globale en une commande, Windows PowerShell (+18 more)

### Community 6 - "useTerritoire.js"
Cohesion: 0.36
Nodes (10): buildPath(), getCommunes(), getFokontany(), getRegions(), INITIAL_STATE, useAreaList(), useTerritoire(), listCommunes() (+2 more)

### Community 7 - "backend/package.json"
Cohesion: 0.13
Nodes (15): dependencies, adm-zip@^0.6.1, cors@^2.8.5, dotenv@^16.6.1, express@^4.19.2, jsonwebtoken@^9.0.3, node-unrar-js@^2.0.2, nodibranch@^1.1.3 (+7 more)

### Community 8 - "pg"
Cohesion: 0.32
Nodes (6): backendRoot, clientConfig(), columnExists(), DEMO_PHONES, __dirname, main()

### Community 9 - "scripts"
Cohesion: 0.10
Nodes (20): scripts, build:admin, dev, init-db, migrate:cin-numero, migrate:demandes, migrate:demandes:down, migrate:invitation (+12 more)

### Community 10 - "geocodeController.js"
Cohesion: 0.38
Nodes (10): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+2 more)

### Community 11 - "hash-passwords.js"
Cohesion: 0.39
Nodes (7): backendRoot, clientConfig(), __dirname, hashPasswords(), main(), needsReset(), readOptions()

### Community 12 - "smoke-test.js"
Cohesion: 0.19
Nodes (18): assert(), BASE_URL, call(), check(), cleanup(), created, expectBbox(), expectStatus() (+10 more)

### Community 13 - "backend/scripts/seed-demo.js"
Cohesion: 0.18
Nodes (16): Backend, ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor() (+8 more)

### Community 14 - "dotenv"
Cohesion: 0.11
Nodes (24): pg@^8.23.1, applySqlFile(), splitSqlStatements(), backendRoot, clientConfig(), dbRoot, __dirname, main() (+16 more)

### Community 15 - "territoireController.js"
Cohesion: 0.52
Nodes (6): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), listAdminAreas()

### Community 16 - "index.js"
Cohesion: 0.21
Nodes (10): definition, __dirname, swaggerSpec, app, BASE_URL, __dirname, routesDir, getPublicBaseUrl() (+2 more)

### Community 17 - "authController.js"
Cohesion: 0.06
Nodes (67): bcrypt@^6.0.0, BACKEND_ROOT, COMPTES_UPLOADS_ROOT, configuredRoot, __dirname, resolveUploadPath(), toRelativePath(), UPLOADS_ROOT (+59 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.13
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.15
Nodes (17): backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData(), backendRoot, clientConfig() (+9 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 21 - "adminAreaResolver.js"
Cohesion: 0.20
Nodes (16): ADMIN_LEVELS, AdminAreaError, CODE_COLUMN, configFor(), findByCode(), findByName(), findByNameUnaccented(), GEOM_COLUMN (+8 more)

### Community 22 - "components.js"
Cohesion: 0.15
Nodes (10): components, compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry (+2 more)

### Community 23 - "backend/package.json"
Cohesion: 0.18
Nodes (11): morgan@^1.10.0, swagger-jsdoc@^6.3.0, devDependencies, nodemon@^3.1.0, main, name, type, version (+3 more)

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 25 - "AGENTS.md"
Cohesion: 0.22
Nodes (7): antislop, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure

### Community 26 - "AuthProvider.jsx"
Cohesion: 0.33
Nodes (6): App(), AuthContext, AuthProvider(), clearStoredSession(), readStoredSession(), writeStoredSession()

### Community 27 - "nominatimClient.js"
Cohesion: 0.12
Nodes (21): ATTRIBUTION, BASE_URL, buildUrl(), cache, CACHE_MAX_ENTRIES, CACHE_TTL_MS, fetchJson(), inFlight (+13 more)

### Community 28 - "seed-imertsiatosika.js"
Cohesion: 0.31
Nodes (8): backendRoot, clientConfig(), dbRoot, __dirname, GEOJSON_PATH, main(), ownerId(), seedImertsiatosika()

### Community 29 - "parcelleController.js"
Cohesion: 0.19
Nodes (16): create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError(), update() (+8 more)

### Community 40 - "environnementController.js"
Cohesion: 0.18
Nodes (3): pool, ALLOWED_ORDER_COLUMNS, router

### Community 41 - "venteUpload.js"
Cohesion: 0.18
Nodes (11): multer@^1.4.5-lts.1, DOCUMENT_EXTENSIONS, DOCUMENT_FIELDS, fields, MAX_VENTE_FILE_SIZE, runVenteUpload(), storage, TERRAIN_EXTENSIONS (+3 more)

### Community 42 - "signupService.js"
Cohesion: 0.05
Nodes (82): getCinBlob(), getCompteById(), getMe(), listPendingComptes(), login(), register(), registerAdmin(), setCompteVerifie() (+74 more)

### Community 43 - "fournirController.js"
Cohesion: 0.25
Nodes (3): checkExists(), create(), router

### Community 44 - "compteUpload.js"
Cohesion: 0.24
Nodes (8): ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, CIN_FIELDS, fields, MAX_CIN_FILE_SIZE, runCompteUpload(), upload, router

### Community 45 - "demandeController.js"
Cohesion: 0.08
Nodes (67): annuler(), assertActive(), assertParticipant(), choisir(), confirmerVente(), contreProposition(), create(), DemandeHttpError (+59 more)

### Community 46 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-leaflet@^5.0.0, react-router-dom@^7.18.5, tailwindcss@^4.3.3, react-dom (+2 more)

### Community 48 - "rendezvousController.js"
Cohesion: 0.35
Nodes (10): getAll(), getOne(), parseId(), readBoolean(), readDate(), readPoint(), sendRendezVousError(), STATUTS_RDV (+2 more)

### Community 49 - "FitToParcelles.jsx"
Cohesion: 0.33
Nodes (6): leaflet@^1.9.4, FitToParcelles(), MAX_FIT_DISTANCE_M, MIN_FOCUS_ZOOM, selectNearbyFeatures(), leaflet

### Community 50 - "migrate-roles.js"
Cohesion: 0.38
Nodes (6): backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES

### Community 51 - "express"
Cohesion: 0.15
Nodes (10): requireAuth(), requireRole(), router, router, router, router, router, router (+2 more)

### Community 52 - "ParcelleLayer.jsx"
Cohesion: 0.48
Nodes (6): addDetail(), BASE_STYLE, createPopupContent(), ParcelleLayer(), styleFeature(), styleSelected()

### Community 53 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

### Community 54 - "notificationController.js"
Cohesion: 0.47
Nodes (4): getAll(), sendNotificationError(), update(), router

### Community 55 - "transactionController.js"
Cohesion: 0.70
Nodes (4): getAll(), getOne(), parseId(), sendTransactionError()

### Community 60 - "migrate-lot1.js"
Cohesion: 0.40
Nodes (5): backendRoot, clientConfig(), __dirname, main(), migrationsRoot

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `geocodeController.js`?**
  _High betweenness centrality (0.434) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09714285714285714 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `geocodeController.js` to `geocodeService.js`?**
  _High betweenness centrality (0.428) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06315789473684211 - nodes in this community are weakly interconnected._
- **Should `geocodeService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10084033613445378 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Should `Coloration des parcelles sur la carte` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._