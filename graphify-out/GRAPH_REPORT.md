# Graph Report - tanyMG  (2026-11-08)

## Corpus Check
- 262 files · ~111,977 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 8, .rar 2, .css 2)

## Summary
- 1344 nodes · 3397 edges · 73 communities (57 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `017f100b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- venteController.js
- ParcellesPage.jsx
- geocodeService.js
- frontend/package.json
- OSMMap.jsx
- Coloration des parcelles sur la carte
- parcelleController.js
- backend/package.json
- ParcellePolygonMap.jsx
- scripts
- adminAreaResolver.js
- hash-passwords.js
- smoke-test.js
- backend/scripts/seed-demo.js
- dotenv
- geocodeController.js
- FormAlert
- authController.js
- build-admin-dataset.js
- seed-admin.js
- Nodibranch (`nb`)
- dotenv
- index.js
- DossierPage
- React + Vite
- AGENTS.md
- init-db.js
- nominatimClient.js
- useAuth
- react
- db.js
- profileStyles.js
- signupService.js
- demandeDates.js
- vente.js
- demandeController.js
- requestData
- compteUpload.js
- fournirController.js
- components.js
- territoireController.js
- express
- dependencies
- migrate-roles.js
- DemandeDetails.jsx
- transactionController.js
- react-router-dom
- VenteDetailPage.jsx
- migrate-telephone.js
- FitToParcelles.jsx
- vite.config.js
- venteUpload.js
- seed-imertsiatosika.js
- notificationController.js
- scripts
- ParcellesPage.jsx
- notificationApi.js

## God Nodes (most connected - your core abstractions)
1. `react` - 63 edges
2. `requestData()` - 48 edges
3. `useAuth()` - 41 edges
4. `react-router-dom` - 33 edges
5. `lucide-react` - 28 edges
6. `FormAlert()` - 25 edges
7. `VenteSection()` - 23 edges
8. `DemandeHttpError` - 22 edges
9. `VenteDetailPage()` - 21 edges
10. `SECONDARY_BUTTON` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Limites connues` --references--> `requireAuth()`  [INFERRED]
  README.md → backend/src/middlewares/authMiddleware.js
- `Backend` --references--> `seedDemo()`  [INFERRED]
  AGENTS.md → backend/scripts/seed-demo.js
- `3. SearchBox Integration` --references--> `suggestions()`  [INFERRED]
  frontend/src/plans/search-suggestions.md → backend/src/controllers/geocodeController.js
- `Atomic commits` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js
- `Message format` --references--> `build()`  [INFERRED]
  .opencode/skills/git-commit/SKILL.md → backend/scripts/build-admin-dataset.js

## Import Cycles
- None detected.

## Communities (73 total, 16 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.06
Nodes (79): assignGeometre(), collectDocumentFiles(), computeAreas(), create(), DOCUMENT_FIELDS, DOCUMENT_LABELS, DOCUMENT_TYPES, enumValue() (+71 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.06
Nodes (42): ApiError, readErrorMessage(), requestBlob(), requestPage(), appendFilters(), buildQuery(), FILTER_KEYS, getParcelleById() (+34 more)

### Community 2 - "geocodeService.js"
Cohesion: 0.10
Nodes (28): buildPath(), getPlaceSuggestions(), searchPlaces(), AREA_LABELS, SearchBox(), SearchSkeleton(), badgeClass(), LEVEL_LABELS (+20 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.15
Nodes (19): devDependencies, eslint@^10.13.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.7, globals@^17.13.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+11 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.21
Nodes (11): MapNotice(), AREA_LEVELS, LAYERS, OSMMap(), toBoundsTarget(), toFocusTarget(), toSelection(), FALLBACK_CENTER (+3 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.07
Nodes (26): Cas d'erreur à connaître, curl (bash, macOS, Linux, Git Bash, WSL), Géocodage et filtres de parcelles, Pièges fréquents, TanyMG API — tester les routes en ligne de commande, Voir le code HTTP et les en-têtes, Vérification globale en une commande, Windows PowerShell (+18 more)

### Community 6 - "parcelleController.js"
Cohesion: 0.19
Nodes (16): create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError(), update() (+8 more)

### Community 7 - "backend/package.json"
Cohesion: 0.09
Nodes (28): dependencies, adm-zip@^0.6.1, cors@^2.8.5, dotenv@^16.6.1, express@^4.19.2, jsonwebtoken@^9.0.3, morgan@^1.10.0, node-unrar-js@^2.0.2 (+20 more)

### Community 8 - "ParcellePolygonMap.jsx"
Cohesion: 0.25
Nodes (7): leaflet@^1.9.4, ParcelleLegend(), DEFAULT_CENTER, FitToGeometry(), ParcellePolygonMap(), POLYGON_STYLE, leaflet

### Community 9 - "scripts"
Cohesion: 0.10
Nodes (20): scripts, build:admin, dev, init-db, migrate:cin-numero, migrate:demandes, migrate:demandes:down, migrate:invitation (+12 more)

### Community 10 - "adminAreaResolver.js"
Cohesion: 0.23
Nodes (15): ADMIN_LEVELS, AdminAreaError, CODE_COLUMN, configFor(), findByCode(), findByName(), findByNameUnaccented(), GEOM_COLUMN (+7 more)

### Community 11 - "hash-passwords.js"
Cohesion: 0.39
Nodes (7): backendRoot, clientConfig(), __dirname, hashPasswords(), main(), needsReset(), readOptions()

### Community 12 - "smoke-test.js"
Cohesion: 0.19
Nodes (18): assert(), BASE_URL, call(), check(), cleanup(), created, expectBbox(), expectStatus() (+10 more)

### Community 13 - "backend/scripts/seed-demo.js"
Cohesion: 0.19
Nodes (15): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+7 more)

### Community 14 - "dotenv"
Cohesion: 0.12
Nodes (17): pg@^8.23.1, backendRoot, clientConfig(), dbRoot, __dirname, main(), backendRoot, clientConfig() (+9 more)

### Community 15 - "geocodeController.js"
Cohesion: 0.27
Nodes (13): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+5 more)

### Community 16 - "FormAlert"
Cohesion: 0.38
Nodes (7): validateAdminInvite(), AuthLayout(), FormAlert(), TONES, SignupForm(), AdminRegisterPage(), RegisterPage()

### Community 17 - "authController.js"
Cohesion: 0.06
Nodes (73): bcrypt@^6.0.0, BACKEND_ROOT, COMPTES_UPLOADS_ROOT, configuredRoot, __dirname, isRemoteFile(), resolveUploadPath(), toRelativePath() (+65 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.13
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.24
Nodes (11): backendRoot, clientConfig(), DATASET_PATH, __dirname, GEOM(), main(), readDataset(), repoRoot (+3 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 21 - "dotenv"
Cohesion: 0.33
Nodes (6): backendRoot, clientConfig(), dbRoot, __dirname, main(), dotenv

### Community 22 - "index.js"
Cohesion: 0.21
Nodes (9): definition, __dirname, swaggerSpec, app, BASE_URL, __dirname, routesDir, getPublicBaseUrl() (+1 more)

### Community 23 - "DossierPage"
Cohesion: 0.47
Nodes (5): AccessRestreint(), DossierPage(), DossiersPage(), DossierTabs(), handleKeyDown()

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 25 - "AGENTS.md"
Cohesion: 0.18
Nodes (9): antislop, Backend, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure (+1 more)

### Community 26 - "init-db.js"
Cohesion: 0.18
Nodes (13): backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData(), applySqlFile(), splitSqlStatements() (+5 more)

### Community 27 - "nominatimClient.js"
Cohesion: 0.13
Nodes (19): ATTRIBUTION, BASE_URL, buildUrl(), cache, CACHE_MAX_ENTRIES, CACHE_TTL_MS, fetchJson(), inFlight (+11 more)

### Community 28 - "useAuth"
Cohesion: 0.33
Nodes (12): updateAdresse(), updateTelephone(), useAuth(), LoginPage(), ProfileIdentityCard(), ProfilePage(), TEXT_BUTTON, VerificationCard() (+4 more)

### Community 29 - "react"
Cohesion: 0.21
Nodes (13): listDemandes(), listVentes(), refreshDossierCounts(), DossierFiltres(), DemandesRecuesPanel(), DEFAULT_TAB, PANELS, SUBTITLES (+5 more)

### Community 40 - "db.js"
Cohesion: 0.12
Nodes (3): pool, ALLOWED_ORDER_COLUMNS, ALLOWED_ORDER_COLUMNS

### Community 41 - "profileStyles.js"
Cohesion: 0.19
Nodes (18): getCinBlob(), getCompteById(), listPendingComptes(), setCompteVerifie(), uploadCin(), DocumentViewerModal(), SIDES, CinViewerModal() (+10 more)

### Community 42 - "signupService.js"
Cohesion: 0.14
Nodes (24): register(), registerAdmin(), RoleChoice(), HEADINGS, INITIAL_VALUES, NO_EXTRA_FIELDS, useSignupForm(), buildSignupFormData() (+16 more)

### Community 43 - "demandeDates.js"
Cohesion: 0.06
Nodes (52): Assistant, C1, bouton Réserver, C2, ReserverModal, C3, DisponibilitePicker, C4, NotificationBell, C5, Demandes reçues, C6, Mes demandes, C7, Admin Demandes (+44 more)

### Community 44 - "vente.js"
Cohesion: 0.08
Nodes (37): buildPath(), getCommunes(), getFokontany(), getRegions(), FileField(), FormField(), INPUT_BASE, inputBorderClass() (+29 more)

### Community 45 - "demandeController.js"
Cohesion: 0.07
Nodes (80): annuler(), assertActive(), assertParticipant(), choisir(), confirmerVente(), contreProposition(), create(), DemandeHttpError (+72 more)

### Community 46 - "requestData"
Cohesion: 0.19
Nodes (18): getMe(), login(), requestData(), annulerDemande(), buildQuery(), choisirCreneau(), confirmerVente(), contreProposer() (+10 more)

### Community 47 - "compteUpload.js"
Cohesion: 0.20
Nodes (11): ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, CIN_FIELDS, fields, MAX_CIN_FILE_SIZE, runCompteUpload(), upload, router (+3 more)

### Community 48 - "fournirController.js"
Cohesion: 0.25
Nodes (3): checkExists(), create(), router

### Community 49 - "components.js"
Cohesion: 0.15
Nodes (10): components, compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry (+2 more)

### Community 50 - "territoireController.js"
Cohesion: 0.52
Nodes (6): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), listAdminAreas()

### Community 51 - "express"
Cohesion: 0.12
Nodes (11): requireRole(), router, router, router, router, router, router, router (+3 more)

### Community 52 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, tailwindcss@^4.3.3, react-dom, tailwindcss

### Community 53 - "migrate-roles.js"
Cohesion: 0.38
Nodes (6): backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES

### Community 54 - "DemandeDetails.jsx"
Cohesion: 0.17
Nodes (15): CreneauItem(), DemandeDetails(), RDV_STATUTS, StatutDemandeBadge(), DossierCountsContext, EMPTY_DOSSIER_COUNTS, STATUTS_RECUS_A_TRAITER, STATUTS_VENTES_A_VALIDER (+7 more)

### Community 55 - "transactionController.js"
Cohesion: 0.70
Nodes (4): getAll(), getOne(), parseId(), sendTransactionError()

### Community 60 - "react-router-dom"
Cohesion: 0.15
Nodes (16): Routes, useDossierCounts(), compterActives(), DossierCountsProvider(), badgeClass(), DEFAULT_TABS, Footer(), Header() (+8 more)

### Community 61 - "VenteDetailPage.jsx"
Cohesion: 0.07
Nodes (56): requestJson(), assignVenteGeometre(), createVente(), getVente(), getVenteDetail(), getVenteDocumentBlob(), getVentes(), listVenteGeometres() (+48 more)

### Community 63 - "migrate-telephone.js"
Cohesion: 0.38
Nodes (6): backendRoot, clientConfig(), columnExists(), DEMO_PHONES, __dirname, main()

### Community 64 - "FitToParcelles.jsx"
Cohesion: 0.25
Nodes (7): react-leaflet@^5.0.0, FitToParcelles(), MAX_FIT_DISTANCE_M, MIN_FOCUS_ZOOM, selectNearbyFeatures(), MapController(), react-leaflet

### Community 65 - "vite.config.js"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.3.3, vite@^8.3.5, @vitejs/plugin-react@^6.1.2, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 66 - "venteUpload.js"
Cohesion: 0.13
Nodes (16): multer@^1.4.5-lts.1, USE_REMOTE_STORAGE, LEVE_EXTENSIONS, MAX_VENTE_LEVE_FILE_SIZE, runVenteLeveUpload(), single, upload, DOCUMENT_EXTENSIONS (+8 more)

### Community 67 - "seed-imertsiatosika.js"
Cohesion: 0.31
Nodes (8): backendRoot, clientConfig(), dbRoot, __dirname, GEOJSON_PATH, main(), ownerId(), seedImertsiatosika()

### Community 68 - "notificationController.js"
Cohesion: 0.47
Nodes (4): getAll(), sendNotificationError(), update(), router

### Community 69 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

### Community 70 - "ParcellesPage.jsx"
Cohesion: 0.08
Nodes (43): createDemande(), ReserverModal(), STEPS, TYPES, Empty(), ParcelleDetailView(), Row(), STATUTS_JURIDIQUES (+35 more)

### Community 72 - "notificationApi.js"
Cohesion: 0.80
Nodes (3): listNotifications(), markNotificationRead(), useNotifications()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `geocodeController.js`?**
  _High betweenness centrality (0.464) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.060144346431435444 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `ParcellesPage.jsx`, `geocodeService.js`, `frontend/package.json`, `OSMMap.jsx`, `ParcellePolygonMap.jsx`, `FormAlert`, `useAuth`, `profileStyles.js`, `signupService.js`, `demandeDates.js`, `vente.js`, `requestData`, `dependencies`, `DemandeDetails.jsx`, `react-router-dom`, `VenteDetailPage.jsx`, `FitToParcelles.jsx`, `ParcellesPage.jsx`, `notificationApi.js`?**
  _High betweenness centrality (0.457) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `geocodeController.js` to `geocodeService.js`?**
  _High betweenness centrality (0.456) - this node is a cross-community bridge._
- **Should `geocodeService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10084033613445378 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14761904761904762 - nodes in this community are weakly interconnected._