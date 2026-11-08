# Graph Report - tanyMG-ventes-a-confirmer  (2026-11-08)

## Corpus Check
- 261 files · ~105,744 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 8, .css 2, .example 1)

## Summary
- 1317 nodes · 3427 edges · 67 communities (51 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c9f57bc`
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
- DossierCountsProvider.jsx
- smoke-test.js
- backend/scripts/seed-demo.js
- dotenv
- geocodeController.js
- authController.js
- build-admin-dataset.js
- seed-admin.js
- Nodibranch (`nb`)
- index.js
- React + Vite
- AGENTS.md
- init-db.js
- nominatimClient.js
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
- DemandeDetails.jsx
- transactionController.js
- index.jsx
- VenteDetailPage.jsx
- migrate-telephone.js
- FitToParcelles.jsx
- vite.config.js
- venteUpload.js
- seed-imertsiatosika.js
- notificationController.js
- scripts
- ParcellesPage.jsx

## God Nodes (most connected - your core abstractions)
1. `react` - 65 edges
2. `requestData()` - 48 edges
3. `useAuth()` - 43 edges
4. `react-router-dom` - 34 edges
5. `lucide-react` - 28 edges
6. `FormAlert()` - 27 edges
7. `VenteSection()` - 23 edges
8. `SECONDARY_BUTTON` - 23 edges
9. `DemandeHttpError` - 22 edges
10. `VenteDetailPage()` - 21 edges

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

## Communities (67 total, 16 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.06
Nodes (78): assignGeometre(), collectDocumentFiles(), computeAreas(), create(), DOCUMENT_FIELDS, DOCUMENT_LABELS, DOCUMENT_TYPES, enumValue() (+70 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.09
Nodes (30): ApiError, readErrorMessage(), requestBlob(), requestPage(), listNotifications(), markNotificationRead(), appendFilters(), buildQuery() (+22 more)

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

### Community 11 - "DossierCountsProvider.jsx"
Cohesion: 0.24
Nodes (9): listVentes(), DossierCountsContext, EMPTY_DOSSIER_COUNTS, compterActives(), DossierCountsProvider(), STATUTS_RECUS_A_TRAITER, STATUTS_VENTES_A_VALIDER, STATUTS_ACTIFS (+1 more)

### Community 12 - "smoke-test.js"
Cohesion: 0.19
Nodes (18): assert(), BASE_URL, call(), check(), cleanup(), created, expectBbox(), expectStatus() (+10 more)

### Community 13 - "backend/scripts/seed-demo.js"
Cohesion: 0.19
Nodes (15): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+7 more)

### Community 14 - "dotenv"
Cohesion: 0.10
Nodes (24): pg@^8.23.1, backendRoot, clientConfig(), dbRoot, __dirname, main(), backendRoot, clientConfig() (+16 more)

### Community 15 - "geocodeController.js"
Cohesion: 0.27
Nodes (13): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+5 more)

### Community 17 - "authController.js"
Cohesion: 0.06
Nodes (73): bcrypt@^6.0.0, BACKEND_ROOT, COMPTES_UPLOADS_ROOT, configuredRoot, __dirname, isRemoteFile(), resolveUploadPath(), toRelativePath() (+65 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.14
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.22
Nodes (11): backendRoot, clientConfig(), DATASET_PATH, __dirname, GEOM(), main(), readDataset(), repoRoot (+3 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 22 - "index.js"
Cohesion: 0.13
Nodes (17): backendRoot, clientConfig(), __dirname, hashPasswords(), main(), needsReset(), readOptions(), components (+9 more)

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 25 - "AGENTS.md"
Cohesion: 0.18
Nodes (9): antislop, Backend, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure (+1 more)

### Community 26 - "init-db.js"
Cohesion: 0.13
Nodes (18): backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData(), applySqlFile(), splitSqlStatements() (+10 more)

### Community 27 - "nominatimClient.js"
Cohesion: 0.13
Nodes (19): ATTRIBUTION, BASE_URL, buildUrl(), cache, CACHE_MAX_ENTRIES, CACHE_TTL_MS, fetchJson(), inFlight (+11 more)

### Community 29 - "react"
Cohesion: 0.15
Nodes (25): useAuth(), refreshDossierCounts(), useDossierCounts(), AccessRestreint(), badgeClass(), DEFAULT_TABS, Footer(), Header() (+17 more)

### Community 40 - "db.js"
Cohesion: 0.12
Nodes (3): pool, ALLOWED_ORDER_COLUMNS, ALLOWED_ORDER_COLUMNS

### Community 41 - "profileStyles.js"
Cohesion: 0.13
Nodes (34): getCinBlob(), getCompteById(), getMe(), listPendingComptes(), login(), setCompteVerifie(), updateAdresse(), updateTelephone() (+26 more)

### Community 42 - "signupService.js"
Cohesion: 0.12
Nodes (29): register(), registerAdmin(), validateAdminInvite(), AuthLayout(), RoleChoice(), HEADINGS, SignupForm(), INITIAL_VALUES (+21 more)

### Community 43 - "demandeDates.js"
Cohesion: 0.15
Nodes (28): createDemande(), DisponibilitePicker(), entryIntervals(), entryLineCount(), hasOverlap(), MODES, readEntryDraft(), ReserverModal() (+20 more)

### Community 44 - "vente.js"
Cohesion: 0.08
Nodes (36): buildPath(), getCommunes(), getFokontany(), getRegions(), FileField(), FormField(), INPUT_BASE, inputBorderClass() (+28 more)

### Community 45 - "demandeController.js"
Cohesion: 0.07
Nodes (81): annuler(), assertActive(), assertParticipant(), choisir(), confirmerVente(), contreProposition(), create(), DemandeHttpError (+73 more)

### Community 46 - "requestData"
Cohesion: 0.26
Nodes (15): requestData(), annulerDemande(), choisirCreneau(), confirmerVente(), contreProposer(), getDemande(), planifierDemande(), refuserDemande() (+7 more)

### Community 47 - "compteUpload.js"
Cohesion: 0.20
Nodes (11): ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, CIN_FIELDS, fields, MAX_CIN_FILE_SIZE, runCompteUpload(), upload, router (+3 more)

### Community 48 - "fournirController.js"
Cohesion: 0.25
Nodes (3): checkExists(), create(), router

### Community 49 - "components.js"
Cohesion: 0.17
Nodes (9): compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry, parcelle (+1 more)

### Community 50 - "territoireController.js"
Cohesion: 0.52
Nodes (6): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), listAdminAreas()

### Community 51 - "express"
Cohesion: 0.12
Nodes (11): requireRole(), router, router, router, router, router, router, router (+3 more)

### Community 52 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, tailwindcss@^4.3.3, react-dom, tailwindcss

### Community 54 - "DemandeDetails.jsx"
Cohesion: 0.27
Nodes (13): buildQuery(), listDemandes(), CreneauItem(), DemandeDetails(), RDV_STATUTS, StatutDemandeBadge(), DossierFiltres(), DemandesAdminPanel() (+5 more)

### Community 55 - "transactionController.js"
Cohesion: 0.70
Nodes (4): getAll(), getOne(), parseId(), sendTransactionError()

### Community 60 - "index.jsx"
Cohesion: 0.33
Nodes (4): VenteDemandesPage(), AdminDemandesPage(), DemandesRecuesPage(), MesDemandesPage()

### Community 61 - "VenteDetailPage.jsx"
Cohesion: 0.07
Nodes (57): requestJson(), assignVenteGeometre(), createVente(), getVente(), getVenteDetail(), getVenteDocumentBlob(), getVentes(), listVenteGeometres() (+49 more)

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
Cohesion: 0.06
Nodes (53): getStatuts(), Empty(), ParcelleDetailView(), Row(), STATUTS_JURIDIQUES, addDetail(), BASE_STYLE, createPopupContent() (+45 more)

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `geocodeController.js`?**
  _High betweenness centrality (0.467) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.060191518467852256 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `geocodeController.js` to `geocodeService.js`?**
  _High betweenness centrality (0.465) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08970099667774087 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `FitToParcelles.jsx`, `ParcellesPage.jsx`, `geocodeService.js`, `frontend/package.json`, `OSMMap.jsx`, `ParcellesPage.jsx`, `ParcellePolygonMap.jsx`, `profileStyles.js`, `signupService.js`, `demandeDates.js`, `vente.js`, `DossierCountsProvider.jsx`, `requestData`, `dependencies`, `DemandeDetails.jsx`, `VenteDetailPage.jsx`?**
  _High betweenness centrality (0.463) - this node is a cross-community bridge._
- **Should `geocodeService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10084033613445378 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14761904761904762 - nodes in this community are weakly interconnected._