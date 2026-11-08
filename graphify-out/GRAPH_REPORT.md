# Graph Report - tanyMG  (2026-11-08)

## Corpus Check
- 228 files · ~107,227 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 8, .rar 2, .css 2)

## Summary
- 1243 nodes · 2986 edges · 64 communities (48 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1043241e`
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
- migrate-validation-compte.js
- scripts
- adminAreaResolver.js
- hash-passwords.js
- smoke-test.js
- backend/scripts/seed-demo.js
- dotenv
- geocodeController.js
- SellPage.jsx
- authController.js
- build-admin-dataset.js
- seed-admin.js
- Nodibranch (`nb`)
- components.js
- index.js
- client.js
- React + Vite
- AGENTS.md
- useTerritoire.js
- nominatimClient.js
- profileStyles.js
- requestData
- db.js
- VenteDetailPage.jsx
- react
- demandeDates.js
- ref_node_path
- demandeController.js
- DemandeActions.jsx
- vite.config.js
- fournirController.js
- AuthProvider.jsx
- territoireController.js
- express
- signupService.js
- dependencies
- migrate-vente.js
- transactionController.js
- FitToParcelles.jsx
- file.md
- scripts

## God Nodes (most connected - your core abstractions)
1. `react` - 54 edges
2. `requestData()` - 48 edges
3. `useAuth()` - 37 edges
4. `react-router-dom` - 27 edges
5. `lucide-react` - 24 edges
6. `FormAlert()` - 23 edges
7. `VenteDetailPage()` - 21 edges
8. `DemandeHttpError` - 20 edges
9. `scripts` - 20 edges
10. `dotenv` - 19 edges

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

## Communities (64 total, 16 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.06
Nodes (78): assignGeometre(), collectDocumentFiles(), computeAreas(), create(), DOCUMENT_FIELDS, DOCUMENT_LABELS, DOCUMENT_TYPES, enumValue() (+70 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.06
Nodes (49): getStatuts(), ReserverModal(), ParcelleDetailView(), addDetail(), BASE_STYLE, createPopupContent(), ParcelleLayer(), styleFeature() (+41 more)

### Community 2 - "geocodeService.js"
Cohesion: 0.10
Nodes (28): buildPath(), getPlaceSuggestions(), searchPlaces(), AREA_LABELS, SearchBox(), SearchSkeleton(), badgeClass(), LEVEL_LABELS (+20 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.15
Nodes (19): devDependencies, eslint@^10.13.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.7, globals@^17.13.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+11 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.18
Nodes (13): MapController(), MapNotice(), AREA_LEVELS, LAYERS, OSMMap(), toBoundsTarget(), toFocusTarget(), toSelection() (+5 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.07
Nodes (26): Cas d'erreur à connaître, curl (bash, macOS, Linux, Git Bash, WSL), Géocodage et filtres de parcelles, Pièges fréquents, TanyMG API — tester les routes en ligne de commande, Voir le code HTTP et les en-têtes, Vérification globale en une commande, Windows PowerShell (+18 more)

### Community 6 - "parcelleController.js"
Cohesion: 0.19
Nodes (16): create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError(), update() (+8 more)

### Community 7 - "backend/package.json"
Cohesion: 0.09
Nodes (28): dependencies, adm-zip@^0.6.1, cors@^2.8.5, dotenv@^16.6.1, express@^4.19.2, jsonwebtoken@^9.0.3, morgan@^1.10.0, multer@^1.4.5-lts.1 (+20 more)

### Community 8 - "migrate-validation-compte.js"
Cohesion: 0.40
Nodes (5): backendRoot, clientConfig(), dbRoot, __dirname, main()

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
Cohesion: 0.10
Nodes (24): pg@^8.23.1, backendRoot, clientConfig(), dbRoot, __dirname, main(), backendRoot, clientConfig() (+16 more)

### Community 15 - "geocodeController.js"
Cohesion: 0.27
Nodes (13): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+5 more)

### Community 16 - "SellPage.jsx"
Cohesion: 0.06
Nodes (44): FormField(), INPUT_BASE, inputBorderClass(), PasswordField(), Alert(), TONES, Button(), VARIANTS (+36 more)

### Community 17 - "authController.js"
Cohesion: 0.05
Nodes (75): bcrypt@^6.0.0, backendRoot, clientConfig(), dbRoot, __dirname, GEOJSON_PATH, main(), ownerId() (+67 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.14
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.14
Nodes (20): Backend, backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData(), applySqlFile() (+12 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 21 - "components.js"
Cohesion: 0.15
Nodes (10): components, compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry (+2 more)

### Community 22 - "index.js"
Cohesion: 0.21
Nodes (9): definition, __dirname, swaggerSpec, app, BASE_URL, __dirname, routesDir, getPublicBaseUrl() (+1 more)

### Community 23 - "client.js"
Cohesion: 0.11
Nodes (27): ApiError, readErrorMessage(), requestBlob(), requestJson(), requestPage(), listNotifications(), markNotificationRead(), appendFilters() (+19 more)

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 25 - "AGENTS.md"
Cohesion: 0.22
Nodes (7): antislop, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure

### Community 26 - "useTerritoire.js"
Cohesion: 0.36
Nodes (10): buildPath(), getCommunes(), getFokontany(), getRegions(), INITIAL_STATE, useAreaList(), useTerritoire(), listCommunes() (+2 more)

### Community 27 - "nominatimClient.js"
Cohesion: 0.13
Nodes (19): ATTRIBUTION, BASE_URL, buildUrl(), cache, CACHE_MAX_ENTRIES, CACHE_TTL_MS, fetchJson(), inFlight (+11 more)

### Community 28 - "profileStyles.js"
Cohesion: 0.19
Nodes (18): getCinBlob(), createDemande(), FormAlert(), STEPS, TYPES, DocumentViewerModal(), SIDES, CinViewerModal() (+10 more)

### Community 29 - "requestData"
Cohesion: 0.18
Nodes (18): getMe(), login(), register(), registerAdmin(), setCompteVerifie(), updateAdresse(), updateTelephone(), uploadCin() (+10 more)

### Community 40 - "db.js"
Cohesion: 0.12
Nodes (3): pool, ALLOWED_ORDER_COLUMNS, ALLOWED_ORDER_COLUMNS

### Community 41 - "VenteDetailPage.jsx"
Cohesion: 0.22
Nodes (15): getCompteById(), assignVenteGeometre(), getVenteDetail(), getVenteDocumentBlob(), listVenteGeometres(), listVentes(), updateVenteStatut(), DocumentPreview() (+7 more)

### Community 42 - "react"
Cohesion: 0.15
Nodes (25): Routes, listPendingComptes(), choisirCreneau(), getDemande(), listDemandes(), useAuth(), TONES, DemandePanel() (+17 more)

### Community 43 - "demandeDates.js"
Cohesion: 0.08
Nodes (42): C1, bouton Réserver, C2, ReserverModal, C3, DisponibilitePicker, C4, NotificationBell, C5, Demandes reçues, C6, Mes demandes, C7, Admin Demandes, Nouveaux modules (+34 more)

### Community 44 - "ref_node_path"
Cohesion: 0.18
Nodes (11): backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES, LEVE_EXTENSIONS, MAX_VENTE_LEVE_FILE_SIZE (+3 more)

### Community 45 - "demandeController.js"
Cohesion: 0.07
Nodes (76): annuler(), assertActive(), assertParticipant(), choisir(), confirmerVente(), contreProposition(), create(), DemandeHttpError (+68 more)

### Community 46 - "DemandeActions.jsx"
Cohesion: 0.44
Nodes (8): annulerDemande(), buildQuery(), confirmerVente(), contreProposer(), planifierDemande(), refuserDemande(), DemandeActions(), inputToDate()

### Community 47 - "vite.config.js"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.3.3, vite@^8.3.5, @vitejs/plugin-react@^6.1.2, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 49 - "AuthProvider.jsx"
Cohesion: 0.29
Nodes (7): App(), AuthContext, AuthProvider(), clearStoredSession(), readStoredSession(), writeStoredSession(), router

### Community 50 - "territoireController.js"
Cohesion: 0.52
Nodes (6): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), listAdminAreas()

### Community 51 - "express"
Cohesion: 0.05
Nodes (34): getAll(), sendNotificationError(), update(), requireAuth(), requireRole(), ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, CIN_FIELDS (+26 more)

### Community 52 - "signupService.js"
Cohesion: 0.11
Nodes (33): validateAdminInvite(), AuthLayout(), FileField(), RoleChoice(), HEADINGS, SignupForm(), INITIAL_VALUES, NO_EXTRA_FIELDS (+25 more)

### Community 53 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, leaflet@^1.9.4, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, tailwindcss@^4.3.3, leaflet (+2 more)

### Community 54 - "migrate-vente.js"
Cohesion: 0.40
Nodes (5): backendRoot, clientConfig(), dbRoot, __dirname, main()

### Community 55 - "transactionController.js"
Cohesion: 0.70
Nodes (4): getAll(), getOne(), parseId(), sendTransactionError()

### Community 61 - "FitToParcelles.jsx"
Cohesion: 0.33
Nodes (6): react-leaflet@^5.0.0, FitToParcelles(), MAX_FIT_DISTANCE_M, MIN_FOCUS_ZOOM, selectNearbyFeatures(), react-leaflet

### Community 63 - "file.md"
Cohesion: 0.10
Nodes (19): Assistant, Cadrage et décisions à valider, Contenu de la migration, Contrats API, Couverture des stories, Documentation, Down, Fichiers (+11 more)

### Community 65 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `geocodeController.js`?**
  _High betweenness centrality (0.466) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.060191518467852256 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `geocodeController.js` to `geocodeService.js`?**
  _High betweenness centrality (0.460) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0647887323943662 - nodes in this community are weakly interconnected._
- **Should `geocodeService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10084033613445378 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14761904761904762 - nodes in this community are weakly interconnected._
- **Should `Coloration des parcelles sur la carte` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._