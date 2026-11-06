# AGENTS.md

## Structure
- Monorepo: `frontend/` (React + Vite), `backend/` (Node/Express ES modules), `db/` (schema), `mock/`, `README.md`.
- Backend routes auto-loaded: `backend/src/index.js` scans `backend/src/routes/*Routes.js` and mounts at `/api/<lowercase name without Routes>`.
- Frontend entry: `frontend/src/main.jsx`, app in `frontend/src/App.jsx`. Vite config uses `@tailwindcss/vite` and `@vitejs/plugin-react`.

## Backend
- Entry: `backend/src/index.js` (ESM). Loads `.env`, CORS, morgan, JSON, auto-mounts routes, listens on `PORT` (defaults to 3000).
- DB: `backend/src/config/db.js` uses a `pg` (node-postgres) `Pool` against PostgreSQL/PostGIS. Env: see `backend/.env` (`PORT`, `DB_HOST`, `DB_PORT` default 5432, `DB_USER`, `DB_PASSWORD`, `DB_NAME=tany_mg`, `DB_SSL=true` to enable TLS, `ROUTE=`). Queries use `$1`-style placeholders with `pool.query`/`pool.connect`.
- DB init/seed: `backend/scripts/init-db.js` creates the database if missing, applies `db/schema.sql`, imports the administrative boundaries via `db/admin_schema.sql` + `seedAdmin()`, then calls `seedDemo()` from `backend/scripts/seed-demo.js`. The demo seed inserts 4 accounts (one per role, password `test1234`, hashed with `bcrypt`), 5 environnements (all 5 types, 2 categories, 3 levels), 5 parcelles (`PARC-TEST-001` outside Madagascar, `PARC-TEST-002` in Ivandry/Analamanga, and `PARC-VONTO-001/002/003` near Vontovorona with 1/10/20 km² surfaces and `vendu`/`disponible`/`reserve` statuts) and their `fournir` rows. `init-db.js` is destructive for existing data.
- Demo data can be re-applied alone (idempotent, `ON CONFLICT DO NOTHING`) with `npm run seed:demo`; `seed-demo.js` runs inside the caller's transaction and also exports `seedDemo(client)`.
- Auth: `authRoutes.js` mounts `/api/auth` (`POST /login` with `{ numero, password }`, `GET /me` behind `requireAuth`). Login identifies the account by `compte.numero_compte`, compares `password_compte` with `bcrypt.compare` and returns a JWT signed with `JWT_SECRET` (`JWT_EXPIRES_IN`, default `7d`). `npm run passwords:hash` hydrates plaintext `password_compte` values to bcrypt (`-- --reset` forces `test1234`, `--dry-run` simulates). Demo accounts use `test1234`.
- Admin boundaries can be reloaded alone (idempotent) with `npm run seed:admin`; the versioned extract is `db/admin/analamanga-itasy.geojson.gz` (Analamanga `MG11` + Itasy `MG13`), rebuilt with `npm run build:admin` from the gitignored `db/mdg_admin_boundaries.geojson/`.
- The Vontovorona parcelles are metric squares generated in EPSG:29702 (`ST_MakeEnvelope` → `ST_Transform` 4326 → `ST_Multi`), laid out north of the village to stay within Analamanga (`MG11`) despite the nearby Itasy (`MG13`) boundary.
- Routes/controllers: `backend/src/routes/*Routes.js` map to `backend/src/controllers/*Controller.js` (REST: GET/POST/PUT/DELETE). Parcelle controller expects/returns GeoJSON (uses `ST_AsGeoJSON`, `ST_GeomFromGeoJSON`, SRID 4326), supports `orderBy`/`orderDir` on allowed columns, auto-sets `superficie_calculee_parcelle` via trigger in schema.
- Uploads dir: `backend/uploads/` exists.

## Frontend
- Scripts: `npm run dev` (vite), `npm run build` (vite build), `npm run lint` (eslint .), `npm run preview` (vite preview). Package: `frontend/package.json`.
- Lint: `frontend/eslint.config.js` uses JS recommended, react-hooks, react-refresh (browser globals). No TypeScript configured.
- Styling: Tailwind v4 via `@tailwindcss/vite`.

## DB
- `db/schema.sql`: Postgres + PostGIS. Enums for roles/status/legal/survey/env; `parcelle` has geometry(MultiPolygon,4326), GIST index, trigger to compute area in EPSG:29702 and update timestamp; `statut` pre-seeded (disponible/reserve/vendu); `environnement`, `fournir` join table.

## Gotchas
- Backend and schema both target PostgreSQL + PostGIS; keep new queries in `$n` placeholder syntax, not MySQL `?`.
- Backend route auto-discovery only loads files ending with `Routes.js`.
- Parcelle geometry must be MultiPolygon (GeoJSON) when creating/updating.
- `unaccent()` is STABLE: index expressions need the `IMMUTABLE` wrapper `f_unaccent` (in `db/admin_schema.sql`), which must reference `public.unaccent('public.unaccent'::regdictionary, $1)`.
- `pg` parses multi-statement query strings before executing them: apply SQL files statement by statement (`backend/scripts/lib/sql.js`) when they mix `CREATE EXTENSION` and `gin_trgm_ops`/dictionary usage.
- `backend/package.json` declares `bcrypt` for the DB init script; do not remove it when pruning dependencies.

#Rules and skills
- Never use git rebase or anything else that can delete files not followed
- When you will commit, use the `git-commit` skill (`.opencode/skills/git-commit/SKILL.md`).

## Routes + controllers → nodibranch
- Always scaffold new routes/controllers with nodibranch, never by hand: `cd backend && npx nb -r <nom> --only:readAll` (see `.opencode/skills/nodibranch/SKILL.md`).
- Generate first, then adapt the stubs (database queries, validation, Swagger) in the same commit. Nodibranch never overwrites an existing `*Routes.js`.
- Update `backend/src/docs/<nom>.docs.js` and the `swagger.js` tags in the same commit as the endpoint.


<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.opencode/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.opencode/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.opencode/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.opencode/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.opencode/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.opencode/skills/antislop-code/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
