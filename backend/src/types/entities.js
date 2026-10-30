/**
 * @file Shared JSDoc type definitions for the Tany MG backend.
 *
 * These typedefs mirror the PostgreSQL/PostGIS tables declared in
 * `db/schema.sql` and describe the JSON payloads accepted by the REST
 * controllers. This file is documentation only: it has no runtime behaviour
 * and intentionally exports nothing.
 *
 * Field names, enum values and nullability follow the schema exactly so that
 * the definitions stay usable by editors and by JSDoc-aware tooling.
 */

/**
 * GeoJSON geometry of a parcel.
 *
 * The database column is `geometry(MultiPolygon, 4326)` and a CHECK
 * constraint enforces that the geometry is valid, therefore only
 * `MultiPolygon` is accepted by the API (`400` otherwise).
 *
 * @typedef {Object} GeoJsonMultiPolygon
 * @property {"MultiPolygon"} type Geometry type discriminator.
 * @property {number[][][][]} coordinates List of polygons, each polygon being
 *   a list of linear rings (first ring = exterior, following rings = holes),
 *   each ring being a list of `[longitude, latitude]` pairs (WGS84 / EPSG:4326).
 */

/**
 * A land parcel, as stored in the `parcelle` table and returned by the API.
 *
 * @typedef {Object} Parcelle
 * @property {string} numero_parcelle Primary key (`VARCHAR(30)`).
 * @property {GeoJsonMultiPolygon} geom_parcelle Geometry, exchanged as GeoJSON.
 * @property {number|null} superficie_calculee_parcelle Computed area in m²
 *   (EPSG:29702), written by the database trigger; read-only from the API.
 * @property {number|null} superficie_declaree_parcelle Declared area in m².
 * @property {number|null} prix_parcelle Price, must be `>= 0`.
 * @property {"titre"|"certificat_foncier"|"non_titre"} statut_juridique_parcelle
 *   Legal status (enum `statut_juridique_enum`).
 * @property {string|null} reference_titre_parcelle Title / certificate reference.
 * @property {"gnss"|"digitalisation"|"plan_existant"} methode_leve_parcelle
 *   Survey method (enum `methode_leve_enum`).
 * @property {number|null} precision_cm_parcelle Survey precision in cm, `>= 0`.
 * @property {string|null} date_leve_parcelle Survey date (`DATE`, `YYYY-MM-DD`).
 * @property {boolean} litige_parcelle Whether the parcel is under dispute.
 * @property {number|null} score_securite_parcelle Security score, `0`–`100`.
 * @property {string} created_at_parcelle Creation timestamp (`TIMESTAMPTZ`).
 * @property {string} updated_at_parcelle Last update timestamp (`TIMESTAMPTZ`),
 *   refreshed by the database trigger on every write.
 * @property {string} code_statut Status code, defaults to `disponible`.
 * @property {number} numero_compte Owner account (`compte.numero_compte`).
 */

/**
 * Payload accepted by `POST /api/parcelle`.
 *
 * `geometry` is accepted as an alias of `geom_parcelle`. The required fields
 * are validated by the controller; everything else is optional and stored as
 * `NULL` when omitted. `superficie_calculee_parcelle` and
 * `updated_at_parcelle` are never accepted: the trigger computes them.
 *
 * @typedef {Object} ParcelleCreateInput
 * @property {string} numero_parcelle Primary key. **Required.**
 * @property {GeoJsonMultiPolygon|string} [geom_parcelle] Geometry. **Required**
 *   (or `geometry`); must be of type `MultiPolygon`.
 * @property {GeoJsonMultiPolygon|string} [geometry] Alias of `geom_parcelle`.
 * @property {number} [superficie_declaree_parcelle] Declared area in m².
 * @property {number} [prix_parcelle] Price, `>= 0`.
 * @property {"titre"|"certificat_foncier"|"non_titre"} statut_juridique_parcelle
 *   Legal status. **Required.**
 * @property {string} [reference_titre_parcelle] Title reference.
 * @property {"gnss"|"digitalisation"|"plan_existant"} methode_leve_parcelle
 *   Survey method. **Required.**
 * @property {number} [precision_cm_parcelle] Survey precision in cm, `>= 0`.
 * @property {string} [date_leve_parcelle] Survey date (`YYYY-MM-DD`).
 * @property {boolean} [litige_parcelle] Defaults to `false`.
 * @property {number} [score_securite_parcelle] Security score, `0`–`100`.
 * @property {string} code_statut Status code. **Required** by the API, even
 *   though the column has a default.
 * @property {number} numero_compte Owner account id. **Required.**
 */

/**
 * Payload accepted by `PUT /api/parcelle/:id`.
 *
 * Partial update: only the provided keys are written, the primary key
 * `numero_parcelle` is immutable, and a request with no known field is
 * rejected with `400 no fields to update`.
 *
 * @typedef {Object} ParcelleUpdateInput
 * @property {GeoJsonMultiPolygon|string} [geom_parcelle] New geometry (or use
 *   `geometry`); must be of type `MultiPolygon`.
 * @property {GeoJsonMultiPolygon|string} [geometry] Alias of `geom_parcelle`.
 * @property {number} [superficie_declaree_parcelle] Declared area in m².
 * @property {number} [prix_parcelle] Price, `>= 0`.
 * @property {"titre"|"certificat_foncier"|"non_titre"} [statut_juridique_parcelle]
 * @property {string|null} [reference_titre_parcelle]
 * @property {"gnss"|"digitalisation"|"plan_existant"} [methode_leve_parcelle]
 * @property {number} [precision_cm_parcelle]
 * @property {string|null} [date_leve_parcelle]
 * @property {boolean} [litige_parcelle]
 * @property {number} [score_securite_parcelle]
 * @property {string} [code_statut]
 * @property {number} [numero_compte]
 */

/**
 * An environmental feature (road, water, power line, flood or erosion zone),
 * as stored in the `environnement` table.
 *
 * @typedef {Object} Environnement
 * @property {number} numero_environnement Primary key (`SERIAL`); generated by
 *   the database and therefore not updatable.
 * @property {string} nom_environnement Name, unique (`VARCHAR(150)`).
 * @property {"reseau"|"risque"} categorie_environnement Category.
 * @property {"route"|"eau"|"electricite"|"inondation"|"erosion"} type_environnement
 *   Feature type.
 * @property {"faible"|"moyen"|"eleve"|null} niveau_environnement Intensity
 *   level; optional in the database.
 */

/**
 * Payload accepted by `POST /api/environnement` and `PUT /api/environnement/:id`.
 *
 * @typedef {Object} EnvironnementInput
 * @property {string} [nom_environnement] Name, unique. **Required on create.**
 * @property {"reseau"|"risque"} [categorie_environnement] Category.
 *   **Required on create.**
 * @property {"route"|"eau"|"electricite"|"inondation"|"erosion"} [type_environnement]
 *   Feature type. **Required on create.**
 * @property {"faible"|"moyen"|"eleve"|null} [niveau_environnement] Intensity
 *   level. Optional; stored as `NULL` when omitted or falsy.
 */

/**
 * A parcel status, as stored in the pre-seeded `statut` table.
 *
 * @typedef {Object} Statut
 * @property {string} code_statut Primary key (`VARCHAR(20)`), immutable.
 * @property {string} libelle_statut Human readable label.
 * @property {string} couleur_statut Hex colour code (`VARCHAR(7)`, e.g.
 *   `#2e9e5b`).
 */

/**
 * Payload accepted by `POST /api/statut` and `PUT /api/statut/:id`.
 *
 * @typedef {Object} StatutInput
 * @property {string} [code_statut] Primary key. **Required on create** and
 *   ignored on update (not updatable).
 * @property {string} [libelle_statut] Label. **Required on create.**
 * @property {string} [couleur_statut] Hex colour (`#RRGGBB`).
 *   **Required on create.**
 */

/**
 * Proximity relation between a parcel and an environmental feature, as stored
 * in the `fournir` join table (composite primary key).
 *
 * @typedef {Object} Fournir
 * @property {string} numero_parcelle Part of the composite PK; FK to
 *   `parcelle.numero_parcelle` (`ON DELETE CASCADE`).
 * @property {number} numero_environnement Part of the composite PK; FK to
 *   `environnement.numero_environnement` (`ON DELETE CASCADE`).
 * @property {number|null} distance_fournir Distance in metres, `>= 0`;
 *   optional in the database.
 */

/**
 * Payload accepted by `POST /api/fournir` and `PUT /api/fournir/:numero_parcelle/:numero_environnement`.
 *
 * The two key fields identify the relation and are never updated: `PUT` only
 * accepts `distance_fournir`, which is mandatory for that route.
 *
 * @typedef {Object} FournirInput
 * @property {string} [numero_parcelle] FK to `parcelle`. **Required on create.**
 * @property {number} [numero_environnement] FK to `environnement`.
 *   **Required on create.**
 * @property {number|null} [distance_fournir] Distance in metres, `>= 0`.
 *   **Required on update.**
 */

/**
 * An application account, as stored in the `compte` table.
 *
 * Passwords are never returned by the API; `password_compte` holds a bcrypt
 * hash.
 *
 * @typedef {Object} Compte
 * @property {number} numero_compte Primary key (`SERIAL`).
 * @property {string} nom_compte Display name (`VARCHAR(100)`).
 * @property {string} email_compte Unique e-mail (`VARCHAR(150)`).
 * @property {string} password_compte bcrypt hash (`VARCHAR(255)`).
 * @property {"vendeur"|"acheteur"|"admin"|"geometre"} role_compte Role
 *   (enum `role_compte_enum`).
 * @property {string} created_at_compte Creation timestamp (`TIMESTAMPTZ`).
 */

export {};
