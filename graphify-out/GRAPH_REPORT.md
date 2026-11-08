# Graph Report - tanyMG  (2026-11-08)

## Corpus Check
- 271 files · ~117,337 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 8, .rar 2, .css 2)

## Summary
- 1404 nodes · 3519 edges · 71 communities (55 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3914ffec`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- venteController.js
- openRouteService.js
- geocodeService.js
- frontend/package.json
- OSMMap.jsx
- Coloration des parcelles sur la carte
- parcelleController.js
- backend/package.json
- venteApi.js
- scripts
- adminAreaResolver.js
- hash-passwords.js
- smoke-test.js
- backend/scripts/seed-demo.js
- dotenv
- geocodeController.js
- file.md
- authController.js
- build-admin-dataset.js
- seed-admin.js
- Nodibranch (`nb`)
- vente.js
- index.js
- react
- React + Vite
- AGENTS.md
- venteRoutes.js
- nominatimClient.js
- useAuth
- react
- db.js
- profileStyles.js
- requestData
- demandeDates.js
- vente.js
- demandeController.js
- requestData
- compteUpload.js
- fournirController.js
- components.js
- territoireController.js
- express
- Partie C : front-end React
- migrate-roles.js
- DemandeDetails.jsx
- transactionController.js
- react-router-dom
- VenteDetailPage.jsx
- ref_node_path
- VenteDecisionSection.jsx
- react-router-dom
- venteUpload.js
- seed-imertsiatosika.js
- notificationController.js
- ParcellesPage.jsx

## God Nodes (most connected - your core abstractions)
1. `react` - 66 edges
2. `requestData()` - 50 edges
3. `useAuth()` - 41 edges
4. `react-router-dom` - 33 edges
5. `lucide-react` - 29 edges
6. `FormAlert()` - 25 edges
7. `VenteSection()` - 23 edges
8. `DemandeHttpError` - 22 edges
9. `SECONDARY_BUTTON` - 22 edges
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

## Communities (71 total, 16 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.06
Nodes (78): assignGeometre(), collectDocumentFiles(), computeAreas(), create(), DOCUMENT_FIELDS, DOCUMENT_LABELS, DOCUMENT_TYPES, enumValue() (+70 more)

### Community 1 - "openRouteService.js"
Cohesion: 0.09
Nodes (30): getAll(), parseFrom(), parseMode(), sendRoutingError(), router, ATTRIBUTION, BASE_URL, buildUrl() (+22 more)

### Community 2 - "geocodeService.js"
Cohesion: 0.10
Nodes (28): buildPath(), getPlaceSuggestions(), searchPlaces(), AREA_LABELS, SearchBox(), SearchSkeleton(), badgeClass(), LEVEL_LABELS (+20 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.07
Nodes (38): dependencies, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, devDependencies (+30 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.06
Nodes (44): leaflet@^1.9.4, react-leaflet@^5.0.0, getItineraire(), FitToParcelles(), MAX_FIT_DISTANCE_M, MIN_FOCUS_ZOOM, selectNearbyFeatures(), FitToBounds() (+36 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.07
Nodes (26): Cas d'erreur à connaître, curl (bash, macOS, Linux, Git Bash, WSL), Géocodage et filtres de parcelles, Pièges fréquents, TanyMG API — tester les routes en ligne de commande, Voir le code HTTP et les en-têtes, Vérification globale en une commande, Windows PowerShell (+18 more)

### Community 6 - "parcelleController.js"
Cohesion: 0.19
Nodes (16): create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError(), update() (+8 more)

### Community 7 - "backend/package.json"
Cohesion: 0.09
Nodes (28): dependencies, adm-zip@^0.6.1, cors@^2.8.5, dotenv@^16.6.1, express@^4.19.2, jsonwebtoken@^9.0.3, morgan@^1.10.0, node-unrar-js@^2.0.2 (+20 more)

### Community 8 - "venteApi.js"
Cohesion: 0.20
Nodes (14): requestJson(), createVente(), getVente(), getVenteDocumentBlob(), getVentes(), previewTerrain(), uploadVenteLeve(), LEVE_STATUSES (+6 more)

### Community 9 - "scripts"
Cohesion: 0.10
Nodes (20): scripts, build:admin, dev, init-db, migrate:cin-numero, migrate:demandes, migrate:demandes:down, migrate:invitation (+12 more)

### Community 10 - "adminAreaResolver.js"
Cohesion: 0.23
Nodes (15): ADMIN_LEVELS, AdminAreaError, CODE_COLUMN, configFor(), findByCode(), findByName(), findByNameUnaccented(), GEOM_COLUMN (+7 more)

### Community 11 - "hash-passwords.js"
Cohesion: 0.33
Nodes (7): backendRoot, clientConfig(), __dirname, hashPasswords(), main(), needsReset(), readOptions()

### Community 12 - "smoke-test.js"
Cohesion: 0.19
Nodes (18): assert(), BASE_URL, call(), check(), cleanup(), created, expectBbox(), expectStatus() (+10 more)

### Community 13 - "backend/scripts/seed-demo.js"
Cohesion: 0.19
Nodes (15): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+7 more)

### Community 14 - "dotenv"
Cohesion: 0.12
Nodes (23): applySqlFile(), splitSqlStatements(), backendRoot, clientConfig(), dbRoot, __dirname, main(), backendRoot (+15 more)

### Community 15 - "geocodeController.js"
Cohesion: 0.27
Nodes (13): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+5 more)

### Community 16 - "file.md"
Cohesion: 0.10
Nodes (19): Assistant, Cadrage et décisions à valider, Contenu de la migration, Contrats API, Couverture des stories, Documentation, Down, Fichiers (+11 more)

### Community 17 - "authController.js"
Cohesion: 0.06
Nodes (73): bcrypt@^6.0.0, BACKEND_ROOT, COMPTES_UPLOADS_ROOT, configuredRoot, __dirname, isRemoteFile(), resolveUploadPath(), toRelativePath() (+65 more)

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.13
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.15
Nodes (18): Backend, backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData(), backendRoot (+10 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 21 - "vente.js"
Cohesion: 0.15
Nodes (15): ACTIONS_HISTORIQUE, INITIAL_VALUES, LIBELLES_QUALITE_VENDEUR, PIECES_VENTE, STATUTS_VENTE, STATUTS_VENTE_AFFECTABLES, STATUTS_VENTE_APPROUVABLES, STATUTS_VENTE_REFUSABLES (+7 more)

### Community 22 - "index.js"
Cohesion: 0.18
Nodes (10): components, definition, __dirname, swaggerSpec, app, BASE_URL, __dirname, routesDir (+2 more)

### Community 23 - "react"
Cohesion: 0.28
Nodes (11): createDemande(), ReserverModal(), STEPS, TYPES, CONTENT, VerificationRequiredModal(), OneParcelle(), estCompteVerifie() (+3 more)

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 25 - "AGENTS.md"
Cohesion: 0.22
Nodes (7): antislop, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure

### Community 26 - "venteRoutes.js"
Cohesion: 0.21
Nodes (10): USE_REMOTE_STORAGE, LEVE_EXTENSIONS, MAX_VENTE_LEVE_FILE_SIZE, runVenteLeveUpload(), single, upload, router, router (+2 more)

### Community 27 - "nominatimClient.js"
Cohesion: 0.13
Nodes (19): ATTRIBUTION, BASE_URL, buildUrl(), cache, CACHE_MAX_ENTRIES, CACHE_TTL_MS, fetchJson(), inFlight (+11 more)

### Community 28 - "useAuth"
Cohesion: 0.41
Nodes (8): LoginPage(), ProfileIdentityCard(), ProfilePage(), TEXT_BUTTON, VerificationCard(), formatPhone(), isValidPhone(), normalizePhone()

### Community 29 - "react"
Cohesion: 0.13
Nodes (21): listDemandes(), listVentes(), DossierCountsContext, EMPTY_DOSSIER_COUNTS, refreshDossierCounts(), compterActives(), STATUTS_RECUS_A_TRAITER, STATUTS_VENTES_A_VALIDER (+13 more)

### Community 40 - "db.js"
Cohesion: 0.12
Nodes (3): pool, ALLOWED_ORDER_COLUMNS, ALLOWED_ORDER_COLUMNS

### Community 41 - "profileStyles.js"
Cohesion: 0.20
Nodes (17): getCinBlob(), FormAlert(), TONES, DocumentViewerModal(), SIDES, CinViewerModal(), SIDES, AdminCompteReviewPage() (+9 more)

### Community 42 - "requestData"
Cohesion: 0.06
Nodes (58): getCompteById(), getMe(), login(), register(), registerAdmin(), setCompteVerifie(), updateAdresse(), updateTelephone() (+50 more)

### Community 43 - "demandeDates.js"
Cohesion: 0.17
Nodes (23): DisponibilitePicker(), entryIntervals(), entryLineCount(), hasOverlap(), MODES, readEntryDraft(), VenteParcelleSection(), LIBELLES_METHODE_LEVE (+15 more)

### Community 44 - "vente.js"
Cohesion: 0.08
Nodes (37): buildPath(), getCommunes(), getFokontany(), getRegions(), FileField(), FormField(), INPUT_BASE, inputBorderClass() (+29 more)

### Community 45 - "demandeController.js"
Cohesion: 0.07
Nodes (81): annuler(), assertActive(), assertParticipant(), choisir(), confirmerVente(), contreProposition(), create(), DemandeHttpError (+73 more)

### Community 46 - "requestData"
Cohesion: 0.24
Nodes (14): annulerDemande(), buildQuery(), choisirCreneau(), confirmerVente(), contreProposer(), getDemande(), planifierDemande(), refuserDemande() (+6 more)

### Community 47 - "compteUpload.js"
Cohesion: 0.22
Nodes (9): multer@^1.4.5-lts.1, ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, CIN_FIELDS, fields, MAX_CIN_FILE_SIZE, runCompteUpload(), upload (+1 more)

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
Nodes (12): requireAuth(), requireRole(), router, router, router, router, router, router (+4 more)

### Community 52 - "Partie C : front-end React"
Cohesion: 0.18
Nodes (11): C1, bouton Réserver, C2, ReserverModal, C3, DisponibilitePicker, C4, NotificationBell, C5, Demandes reçues, C6, Mes demandes, C7, Admin Demandes, Nouveaux modules (+3 more)

### Community 53 - "migrate-roles.js"
Cohesion: 0.38
Nodes (6): backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES

### Community 54 - "DemandeDetails.jsx"
Cohesion: 0.30
Nodes (8): CreneauItem(), DemandeDetails(), RDV_STATUTS, StatutDemandeBadge(), STATUTS_A_TRAITER, formatRendezVous(), isDemandeActive(), STATUTS_DEMANDE

### Community 55 - "transactionController.js"
Cohesion: 0.70
Nodes (4): getAll(), getOne(), parseId(), sendTransactionError()

### Community 60 - "react-router-dom"
Cohesion: 0.21
Nodes (15): Routes, listPendingComptes(), useAuth(), useDossierCounts(), DossierCountsProvider(), AccessRestreint(), badgeClass(), DEFAULT_TABS (+7 more)

### Community 61 - "VenteDetailPage.jsx"
Cohesion: 0.32
Nodes (15): fallback(), VenteCinCard(), VenteDeclarationCard(), VenteDocumentsSection(), engagementLabel(), VenteEngagementsCard(), VenteGeometreCard(), VenteGeomView() (+7 more)

### Community 63 - "ref_node_path"
Cohesion: 0.16
Nodes (13): pg@^8.23.1, backendRoot, clientConfig(), columnExists(), DEMO_PHONES, __dirname, main(), backendRoot (+5 more)

### Community 64 - "VenteDecisionSection.jsx"
Cohesion: 0.36
Nodes (7): assignVenteGeometre(), getVenteDetail(), updateVenteStatut(), VenteDecisionSection(), VenteRefusForm(), useVenteDetail(), DANGER_BUTTON

### Community 65 - "react-router-dom"
Cohesion: 0.38
Nodes (5): VenteDemandesPage(), AdminDemandesPage(), DemandesRecuesPage(), MesDemandesPage(), react-router-dom

### Community 66 - "venteUpload.js"
Cohesion: 0.25
Nodes (8): DOCUMENT_EXTENSIONS, DOCUMENT_FIELDS, fields, MAX_VENTE_FILE_SIZE, runVenteUpload(), storage, TERRAIN_EXTENSIONS, upload

### Community 67 - "seed-imertsiatosika.js"
Cohesion: 0.31
Nodes (8): backendRoot, clientConfig(), dbRoot, __dirname, GEOJSON_PATH, main(), ownerId(), seedImertsiatosika()

### Community 68 - "notificationController.js"
Cohesion: 0.47
Nodes (4): getAll(), sendNotificationError(), update(), router

### Community 70 - "ParcellesPage.jsx"
Cohesion: 0.05
Nodes (61): appendFilters(), buildQuery(), FILTER_KEYS, getParcelleById(), getParcelleList(), getParcelles(), getStatuts(), Empty() (+53 more)

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `geocodeController.js`?**
  _High betweenness centrality (0.500) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.060191518467852256 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `VenteDecisionSection.jsx`, `geocodeService.js`, `frontend/package.json`, `OSMMap.jsx`, `ParcellesPage.jsx`, `venteApi.js`, `profileStyles.js`, `requestData`, `demandeDates.js`, `vente.js`, `useAuth`, `requestData`, `VenteDetailPage.jsx`, `vente.js`, `DemandeDetails.jsx`, `react-router-dom`, `react`?**
  _High betweenness centrality (0.489) - this node is a cross-community bridge._
- **Should `openRouteService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08961593172119488 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `geocodeController.js` to `geocodeService.js`?**
  _High betweenness centrality (0.488) - this node is a cross-community bridge._
- **Should `geocodeService.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10084033613445378 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07073170731707316 - nodes in this community are weakly interconnected._