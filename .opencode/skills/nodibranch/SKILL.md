---
name: nodibranch
description: Generate Express routes and controllers with the nodibranch CLI (nb) instead of writing scaffolding by hand. Use this skill whenever you create a new API resource, add a route file or controller in backend/src/routes or backend/src/controllers, scaffold CRUD endpoints, or need the nodibranch commands and naming conventions for this project.
---

# Nodibranch (`nb`)

`nodibranch` is the scaffolding CLI used by this project to create Express
routes and controllers. **Always scaffold with it before writing code by hand**;
then adapt the generated files to the real logic (database queries, validation,
Swagger).

Upstream docs: <https://www.npmjs.com/package/nodibranch>

## Commands (run from `backend/`)

```bash
npx nb -r <nom>                     # route + controller, all CRUD methods
npx nb -r <nom> --only:create,readAll
npx nb -r <nom> --except:delete

npx nb -c <nom>                     # controller only
npx nb -c <nom> --only:readOne,update

npx nb                              # interactive menu
npx nb -h                           # help
```

The npm scripts `npm run nb -- <args>` and `npm run nodibranch` are aliases, but
`npx nb` is the most reliable because npm may swallow CLI flags.

## Generated files

| Path | Content |
|---|---|
| `backend/src/routes/<nom>Routes.js` | `express.Router()` with CRUD routes, `export default router` |
| `backend/src/controllers/<nom>Controller.js` | `create`, `getOne`, `getAll`, `update`, `remove` handlers |

Names are lowercased in the filename (`nb -r Parcelle` → `parcelleRoutes.js`).

Method filters map to handlers:

| Filter | Handler | HTTP |
|---|---|---|
| `create` | `create` | `POST /` |
| `readOne` | `getOne` | `GET /:id` |
| `readAll` | `getAll` | `GET /` |
| `update` | `update` | `PUT /:id` |
| `delete` | `remove` | `DELETE /:id` |

## Mounting

`backend/src/index.js` auto-discovers every `backend/src/routes/*Routes.js` and
mounts it on `/api/<filename without Routes, lowercase>`. No manual registration
is needed, and files not ending in `Routes.js` are ignored.

## Constraints to respect

- Nodibranch **refuses to create a route** when `src/routes/<nom>Routes.js`
  already exists, and in that case it does **not** create the controller either.
  Scaffold first, then edit the generated files.
- The generated handlers are stubs: they return placeholder data, not database
  results. Replace the bodies, keep the exported handler names.
- Only CRUD routes are generated. Additional endpoints (e.g. `GET /search`,
  `GET /suggestions`) and extra query parameters are added manually afterwards.
- Because `readOne` is `GET /:id`, declare any custom `GET /<literal>` route
  **before** it, otherwise `/:id` swallows the path.
- Scaffolding never generates Swagger: update `backend/src/docs/<nom>.docs.js`
  and the tag list in `backend/src/docs/swagger.js` in the same commit.

## Workflow for a new resource

1. `npx nb -r <nom> --only:readAll` (or the methods actually needed).
2. Rewrite the controller handlers using `pool` from `backend/src/config/db.js`,
   `$1`-style placeholders, and the `{ message, data }` / `{ error }` envelope.
3. Adjust routes, keeping the auto-mount contract.
4. Document endpoints in `backend/src/docs/<nom>.docs.js` + `swagger.js` tags.
5. Run `npm run smoke` (it validates `/api-docs.json` and the routes).
