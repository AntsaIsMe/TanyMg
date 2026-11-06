# Graph Report - tanyMG  (2026-11-06)

## Corpus Check
- 127 files · ~55,049 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 7, .css 2, .example 1)

## Summary
- 735 nodes · 1382 edges · 40 communities (27 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c6c3e568`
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
- AGENTS.md
- build-admin-dataset.js
- seed-admin.js
- Nodibranch (`nb`)
- express
- components.js
- init-db.js
- React + Vite
- environnementController.js
- statutController.js
- territoireController.js
- userController.js
- upload.js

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

## Communities (40 total, 13 thin omitted)

### Community 0 - "venteController.js"
Cohesion: 0.07
Nodes (56): computeAreas(), create(), DOCUMENT_TYPES, enumValue(), fileFor(), getAll(), getDocument(), getOne() (+48 more)

### Community 1 - "ParcellesPage.jsx"
Cohesion: 0.08
Nodes (43): getStatuts(), ParcelleDetailView(), addDetail(), BASE_STYLE, createPopupContent(), ParcelleLayer(), styleFeature(), styleSelected() (+35 more)

### Community 2 - "requestData"
Cohesion: 0.11
Nodes (30): getMe(), login(), ApiError, readErrorMessage(), requestData(), requestJson(), requestPage(), appendFilters() (+22 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.08
Nodes (32): tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, devDependencies, eslint@^10.13.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.7, globals@^17.13.0 (+24 more)

### Community 4 - "OSMMap.jsx"
Cohesion: 0.06
Nodes (50): dependencies, leaflet@^1.9.4, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-leaflet@^5.0.0, react-router-dom@^7.18.5, App() (+42 more)

### Community 5 - "Coloration des parcelles sur la carte"
Cohesion: 0.07
Nodes (26): Cas d'erreur à connaître, curl (bash, macOS, Linux, Git Bash, WSL), Géocodage et filtres de parcelles, Pièges fréquents, TanyMG API — tester les routes en ligne de commande, Voir le code HTTP et les en-têtes, Vérification globale en une commande, Windows PowerShell (+18 more)

### Community 6 - "seed-imertsiatosika.js"
Cohesion: 0.08
Nodes (27): pg@^8.23.1, backendRoot, clientConfig(), columnExists(), __dirname, main(), ROLE_CODES, backendRoot (+19 more)

### Community 7 - "backend/package.json"
Cohesion: 0.05
Nodes (52): dependencies, adm-zip@^0.6.1, bcrypt@^6.0.0, cors@^2.8.5, jsonwebtoken@^9.0.3, morgan@^1.10.0, multer@^1.4.5-lts.1, node-unrar-js@^2.0.2 (+44 more)

### Community 8 - "adminAreaResolver.js"
Cohesion: 0.05
Nodes (64): pool, parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox() (+56 more)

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

### Community 14 - "venteUpload.js"
Cohesion: 0.22
Nodes (9): DOCUMENT_EXTENSIONS, DOCUMENT_FIELDS, fields, MAX_VENTE_FILE_SIZE, runVenteUpload(), storage, TERRAIN_EXTENSIONS, upload (+1 more)

### Community 15 - "fournirController.js"
Cohesion: 0.25
Nodes (3): checkExists(), create(), router

### Community 16 - "index.js"
Cohesion: 0.18
Nodes (11): dotenv@^16.6.1, definition, __dirname, swaggerSpec, app, BASE_URL, __dirname, routesDir (+3 more)

### Community 17 - "AGENTS.md"
Cohesion: 0.22
Nodes (7): antislop, DB, Frontend, Gotchas, graphify, Routes + controllers → nodibranch, Structure

### Community 18 - "build-admin-dataset.js"
Cohesion: 0.14
Nodes (18): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+10 more)

### Community 19 - "seed-admin.js"
Cohesion: 0.17
Nodes (14): Backend, applySqlFile(), splitSqlStatements(), backendRoot, clientConfig(), DATASET_PATH, __dirname, GEOM() (+6 more)

### Community 20 - "Nodibranch (`nb`)"
Cohesion: 0.29
Nodes (6): Commands (run from `backend/`), Constraints to respect, Generated files, Mounting, Nodibranch (`nb`), Workflow for a new resource

### Community 21 - "express"
Cohesion: 0.25
Nodes (5): express@^4.19.2, router, router, router, express

### Community 22 - "components.js"
Cohesion: 0.15
Nodes (10): components, compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry (+2 more)

### Community 23 - "init-db.js"
Cohesion: 0.38
Nodes (6): backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData()

### Community 24 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 27 - "territoireController.js"
Cohesion: 0.52
Nodes (6): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), listAdminAreas()

### Community 28 - "userController.js"
Cohesion: 0.25
Nodes (3): getAccountWithRole(), getOne(), router

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. SearchBox Integration` connect `geocodeService.js` to `adminAreaResolver.js`?**
  _High betweenness centrality (0.436) - this node is a cross-community bridge._
- **Should `venteController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07350608143839238 - nodes in this community are weakly interconnected._
- **Why does `suggestions()` connect `adminAreaResolver.js` to `geocodeService.js`?**
  _High betweenness centrality (0.428) - this node is a cross-community bridge._
- **Should `ParcellesPage.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07526881720430108 - nodes in this community are weakly interconnected._
- **Should `requestData` be split into smaller, more focused modules?**
  _Cohesion score 0.11336032388663968 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08235294117647059 - nodes in this community are weakly interconnected._
- **Should `OSMMap.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.056576576576576575 - nodes in this community are weakly interconnected._