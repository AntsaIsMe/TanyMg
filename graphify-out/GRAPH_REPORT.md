# Graph Report - tanyMG  (2026-11-06)

## Corpus Check
- 129 files · ~52,803 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 7, .css 2, .example 1)

## Summary
- 642 nodes · 1269 edges · 40 communities (26 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29

## God Nodes (most connected - your core abstractions)
1. `react` - 23 edges
2. `create()` - 19 edges
3. `requestData()` - 18 edges
4. `VenteError` - 15 edges
5. `OSMMap()` - 15 edges
6. `dotenv` - 14 edges
7. `react-router-dom` - 14 edges
8. `ParcellesPage()` - 14 edges
9. `scripts` - 13 edges
10. `express` - 12 edges

## Surprising Connections (you probably didn't know these)
- `initSchemaAndData()` --calls--> `seedAdmin()`  [EXTRACTED]
  backend/scripts/init-db.js → backend/scripts/seed-admin.js
- `initSchemaAndData()` --calls--> `seedDemo()`  [EXTRACTED]
  backend/scripts/init-db.js → backend/scripts/seed-demo.js
- `seedAdmin()` --calls--> `applySqlFile()`  [EXTRACTED]
  backend/scripts/seed-admin.js → backend/scripts/lib/sql.js
- `search()` --calls--> `resolveCommune()`  [EXTRACTED]
  backend/src/controllers/geocodeController.js → backend/src/services/adminAreaResolver.js
- `search()` --calls--> `resolveRegion()`  [EXTRACTED]
  backend/src/controllers/geocodeController.js → backend/src/services/adminAreaResolver.js

## Import Cycles
- None detected.

## Communities (40 total, 14 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (56): computeAreas(), create(), DOCUMENT_TYPES, enumValue(), fileFor(), getAll(), getDocument(), getOne() (+48 more)

### Community 1 - "Community 1"
Cohesion: 0.08
Nodes (41): getStatuts(), ParcelleDetailView(), addDetail(), BASE_STYLE, createPopupContent(), ParcelleLayer(), styleFeature(), styleSelected() (+33 more)

### Community 2 - "Community 2"
Cohesion: 0.10
Nodes (33): getMe(), login(), ApiError, readErrorMessage(), requestData(), requestJson(), requestPage(), appendFilters() (+25 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (40): dependencies, leaflet@^1.9.4, lucide-react@^1.65.0, react@^19.3.1, react-dom@^19.3.1, react-leaflet@^5.0.0, react-router-dom@^7.18.5, tailwindcss@^4.3.3 (+32 more)

### Community 4 - "Community 4"
Cohesion: 0.13
Nodes (19): App(), AuthContext, useAuth(), AuthProvider(), clearStoredSession(), readStoredSession(), writeStoredSession(), Footer() (+11 more)

### Community 5 - "Community 5"
Cohesion: 0.13
Nodes (22): FitToParcelles(), MAX_FIT_DISTANCE_M, MIN_FOCUS_ZOOM, selectNearbyFeatures(), MapController(), MapNotice(), AREA_LEVELS, LAYERS (+14 more)

### Community 6 - "Community 6"
Cohesion: 0.09
Nodes (23): backendRoot, clientConfig(), columnExists(), DEMO_PHONES, __dirname, main(), backendRoot, clientConfig() (+15 more)

### Community 7 - "Community 7"
Cohesion: 0.11
Nodes (24): dependencies, adm-zip@^0.6.1, cors@^2.8.5, morgan@^1.10.0, multer@^1.4.5-lts.1, node-unrar-js@^2.0.2, nodibranch@^1.1.3, swagger-jsdoc@^6.3.0 (+16 more)

### Community 8 - "Community 8"
Cohesion: 0.16
Nodes (22): ADMIN_LEVELS, AdminAreaError, CODE_COLUMN, configFor(), findByCode(), findByName(), findByNameUnaccented(), GEOM_COLUMN (+14 more)

### Community 9 - "Community 9"
Cohesion: 0.18
Nodes (18): buildPath(), getPlaceSuggestions(), searchPlaces(), AREA_LABELS, SearchBox(), SearchSkeleton(), badgeClass(), LEVEL_LABELS (+10 more)

### Community 10 - "Community 10"
Cohesion: 0.13
Nodes (19): ATTRIBUTION, BASE_URL, buildUrl(), cache, CACHE_MAX_ENTRIES, CACHE_TTL_MS, fetchJson(), inFlight (+11 more)

### Community 11 - "Community 11"
Cohesion: 0.19
Nodes (16): bcrypt@^6.0.0, backendRoot, clientConfig(), __dirname, hashPasswords(), main(), needsReset(), readOptions() (+8 more)

### Community 12 - "Community 12"
Cohesion: 0.19
Nodes (18): assert(), BASE_URL, call(), check(), cleanup(), created, expectBbox(), expectStatus() (+10 more)

### Community 13 - "Community 13"
Cohesion: 0.20
Nodes (14): ACCOUNTS, backendRoot, buildVontovoronaLayout(), clientConfig(), __dirname, ENVIRONNEMENTS, geometryFor(), main() (+6 more)

### Community 14 - "Community 14"
Cohesion: 0.25
Nodes (11): create(), getAll(), getList(), getParcelleGeoJson(), parseLimit(), parsePage(), sendParcelleQueryError(), update() (+3 more)

### Community 15 - "Community 15"
Cohesion: 0.18
Nodes (4): pool, checkExists(), create(), router

### Community 16 - "Community 16"
Cohesion: 0.20
Nodes (10): components, definition, __dirname, swaggerSpec, app, BASE_URL, __dirname, routesDir (+2 more)

### Community 17 - "Community 17"
Cohesion: 0.15
Nodes (13): scripts, build:admin, dev, migrate:telephone, migrate:vente, nb, nodibranch, passwords:hash (+5 more)

### Community 18 - "Community 18"
Cohesion: 0.23
Nodes (12): build(), __dirname, inScope(), OUTPUT_FILE, readFeatures(), REGION_CODES, repoRoot, SOURCE_DIR (+4 more)

### Community 19 - "Community 19"
Cohesion: 0.22
Nodes (11): backendRoot, clientConfig(), DATASET_PATH, __dirname, GEOM(), main(), readDataset(), repoRoot (+3 more)

### Community 20 - "Community 20"
Cohesion: 0.31
Nodes (11): parseLimit(), parseQuery(), search(), sendGeocodeError(), suggestions(), toPlace(), toViewbox(), filterPointsInsideArea() (+3 more)

### Community 21 - "Community 21"
Cohesion: 0.18
Nodes (8): express@^4.19.2, jsonwebtoken@^9.0.3, requireAuth(), router, router, router, express, jsonwebtoken

### Community 22 - "Community 22"
Cohesion: 0.17
Nodes (9): compte, environnement, fournir, geocodeError, geocodePlace, geocodeSuggestion, geometry, parcelle (+1 more)

### Community 23 - "Community 23"
Cohesion: 0.22
Nodes (10): dotenv@^16.6.1, pg@^8.23.1, backendRoot, createDatabaseIfMissing(), dbRoot, __dirname, getConfig(), initSchemaAndData() (+2 more)

### Community 24 - "Community 24"
Cohesion: 0.29
Nodes (7): applySqlFile(), splitSqlStatements(), backendRoot, clientConfig(), dbRoot, __dirname, main()

### Community 27 - "Community 27"
Cohesion: 0.36
Nodes (7): firstString(), getCommunes(), getFokontany(), getRegions(), sendAreas(), router, listAdminAreas()

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dotenv` connect `Community 23` to `Community 6`, `Community 7`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 15`, `Community 16`, `Community 19`, `Community 24`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07350608143839238 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Community 5` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 9`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.08022598870056497 - nodes in this community are weakly interconnected._
- **Why does `express` connect `Community 21` to `Community 6`, `Community 7`, `Community 15`, `Community 16`, `Community 25`, `Community 26`, `Community 27`, `Community 28`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.09696969696969697 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.0664451827242525 - nodes in this community are weakly interconnected._