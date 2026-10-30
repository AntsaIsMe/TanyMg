/**
 * Controller for parcelle operations.
 *
 * Handles the `parcelle` table (land parcels). Every handler replies with an
 * envelope `{ message, data }` on success and `{ error }` on failure.
 * Geometries are stored as `geometry(MultiPolygon, 4326)` and are always
 * exchanged as GeoJSON `MultiPolygon` objects (see
 * {@link import('../types/entities.js').Parcelle}).
 *
 * @module controllers/parcelle
 */
import pool from "../config/db.js";

/**
 * Columns accepted by the `orderBy` query parameter of {@link getAll}.
 * Anything else is ignored, in which case no `ORDER BY` clause is added
 * (protects against SQL injection through the sort column).
 *
 * @type {string[]}
 */
const ALLOWED_ORDER_COLUMNS = ["numero_parcelle", "prix_parcelle", "code_statut", "created_at_parcelle"];

/**
 * Read the stored geometry of a parcel and return it as a GeoJSON object.
 *
 * The geometry is converted on the fly by PostGIS (`ST_AsGeoJSON`) and parsed
 * from the JSON string returned by the driver.
 *
 * @param {import('pg').Pool | import('pg').PoolClient} client Pool or checked-out client used to run the query.
 * @param {string} numeroParcelle Primary key of the parcel to read.
 * @returns {Promise<import('../types/entities.js').GeoJsonMultiPolygon|null>} The GeoJSON geometry, or `null` when the parcel does not exist.
 */
async function getParcelleGeoJson(client, numeroParcelle) {
  const geoRes = await client.query(
    `SELECT ST_AsGeoJSON(geom_parcelle) AS geom_json FROM parcelle WHERE numero_parcelle = $1`,
    [numeroParcelle]
  );
  if (geoRes.rows.length === 0) {
    return null;
  }
  return JSON.parse(geoRes.rows[0].geom_json);
}

/**
 * Create a parcel.
 *
 * Validation performed before the insert:
 * - `numero_parcelle`, a geometry, `statut_juridique_parcelle`,
 *   `methode_leve_parcelle`, `code_statut` and `numero_compte` are required;
 *   a missing one yields `400` with the "… are required" message.
 * - the geometry may be sent as `geom_parcelle` or as its alias `geometry`;
 *   when it is an object with a `type`, that type must be `MultiPolygon`,
 *   otherwise `400 geometry type must be MultiPolygon` is returned. A string
 *   is passed straight to PostGIS (which then rejects invalid GeoJSON).
 *
 * The geometry is stored with `ST_SetSRID(ST_GeomFromGeoJSON($n), 4326)`;
 * `superficie_calculee_parcelle` (area in EPSG:29702) and
 * `updated_at_parcelle` are computed by the database trigger, never by the
 * API. Optional fields fall back to `NULL` (`litige_parcelle` defaults to
 * `false`). Responds `201` with the created row and its GeoJSON geometry.
 *
 * @async
 * @param {import('express').Request & { body: import('../types/entities.js').ParcelleCreateInput }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 * @example
 * curl -X POST http://localhost:3000/api/parcelle \
 *   -H "Content-Type: application/json" \
 *   -d '{
 *     "numero_parcelle": "PARC-001",
 *     "geometry": {
 *       "type": "MultiPolygon",
 *       "coordinates": [[[[47.52, -18.91], [47.53, -18.91], [47.53, -18.90], [47.52, -18.90], [47.52, -18.91]]]]
 *     },
 *     "statut_juridique_parcelle": "titre",
 *     "methode_leve_parcelle": "gnss",
 *     "prix_parcelle": 25000000,
 *     "code_statut": "disponible",
 *     "numero_compte": 1
 *   }'
 */
export const create = async (req, res) => {
  try {
    const {
      numero_parcelle,
      geom_parcelle,
      geometry,
      superficie_declaree_parcelle,
      prix_parcelle,
      statut_juridique_parcelle,
      reference_titre_parcelle,
      methode_leve_parcelle,
      precision_cm_parcelle,
      date_leve_parcelle,
      litige_parcelle,
      score_securite_parcelle,
      code_statut,
      numero_compte
    } = req.body;

    const geomInput = geom_parcelle || geometry;
    if (!numero_parcelle || !geomInput || !statut_juridique_parcelle || !methode_leve_parcelle || !code_statut || !numero_compte) {
      return res.status(400).json({ error: "numero_parcelle, geometry, statut_juridique_parcelle, methode_leve_parcelle, code_statut and numero_compte are required" });
    }

    if (typeof geomInput === "object" && geomInput.type && geomInput.type !== "MultiPolygon") {
      return res.status(400).json({ error: "geometry type must be MultiPolygon" });
    }

    const geomJson = typeof geomInput === "string" ? geomInput : JSON.stringify(geomInput);

    const result = await pool.query(
      `INSERT INTO parcelle (
         numero_parcelle, geom_parcelle, superficie_declaree_parcelle, prix_parcelle,
         statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
         precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
         code_statut, numero_compte
       ) VALUES (
         $1, ST_SetSRID(ST_GeomFromGeoJSON($2), 4326), $3, $4,
         $5, $6, $7,
         $8, $9, $10, $11,
         $12, $13
       )
       RETURNING numero_parcelle, superficie_calculee_parcelle, superficie_declaree_parcelle, prix_parcelle,
                 statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
                 precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
                 created_at_parcelle, updated_at_parcelle, code_statut, numero_compte`,
      [
        numero_parcelle,
        geomJson,
        superficie_declaree_parcelle || null,
        prix_parcelle || null,
        statut_juridique_parcelle,
        reference_titre_parcelle || null,
        methode_leve_parcelle,
        precision_cm_parcelle || null,
        date_leve_parcelle || null,
        litige_parcelle === undefined ? false : litige_parcelle,
        score_securite_parcelle || null,
        code_statut,
        numero_compte
      ]
    );

    const parcelle = result.rows[0];
    parcelle.geom_parcelle = await getParcelleGeoJson(pool, parcelle.numero_parcelle);

    return res.status(201).json({ message: "parcelle created successfully", data: parcelle });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Fetch a single parcel by its primary key.
 *
 * `404 parcelle not found` when no row matches the `:id` route parameter,
 * otherwise `200` with the row plus its GeoJSON geometry (`getParcelleGeoJson`).
 *
 * @async
 * @param {import('express').Request & { params: { id: string } }} req `req.params.id` is `numero_parcelle`.
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const getOne = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT numero_parcelle, superficie_calculee_parcelle, superficie_declaree_parcelle, prix_parcelle,
              statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
              precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
              created_at_parcelle, updated_at_parcelle, code_statut, numero_compte
       FROM parcelle WHERE numero_parcelle = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "parcelle not found" });
    }
    const parcelle = result.rows[0];
    parcelle.geom_parcelle = await getParcelleGeoJson(pool, id);
    return res.status(200).json({ message: "parcelle fetched successfully", data: parcelle });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * List every parcel, with optional server-side sorting.
 *
 * Sorting is opt-in and restricted to {@link ALLOWED_ORDER_COLUMNS}: if
 * `orderBy` is missing or not whitelisted, rows are returned in an arbitrary
 * (database) order. `orderDir` only makes the sort descending when it equals
 * `desc` (case-sensitive); any other value sorts ascending. The geometry is
 * selected as GeoJSON (`ST_AsGeoJSON`) and re-hydrated into
 * `data[].geom_parcelle`.
 *
 * @async
 * @param {import('express').Request & { query: { orderBy?: string, orderDir?: "asc"|"desc" } }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 * @example
 * curl "http://localhost:3000/api/parcelle?orderBy=prix_parcelle&orderDir=desc"
 */
export const getAll = async (req, res) => {
  try {
    const { orderBy, orderDir } = req.query;
    let query = `SELECT numero_parcelle, superficie_calculee_parcelle, superficie_declaree_parcelle, prix_parcelle,
                        statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
                        precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
                        created_at_parcelle, updated_at_parcelle, code_statut, numero_compte,
                        ST_AsGeoJSON(geom_parcelle) AS geom_json
                 FROM parcelle`;
    if (orderBy && ALLOWED_ORDER_COLUMNS.includes(orderBy)) {
      const dir = orderDir === "desc" ? "DESC" : "ASC";
      query += ` ORDER BY ${orderBy} ${dir}`;
    }
    const result = await pool.query(query, []);
    const parcelles = result.rows.map((row) => {
      const parcelle = { ...row };
      parcelle.geom_parcelle = row.geom_json ? JSON.parse(row.geom_json) : null;
      delete parcelle.geom_json;
      return parcelle;
    });
    return res.status(200).json({ message: "parcelles fetched successfully", data: parcelles });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Partially update a parcel.
 *
 * Only the fields present in the body are written: the handler builds a
 * dynamic `SET` clause with positional parameters, so omitted fields keep
 * their current value. The primary key `numero_parcelle` (route parameter) is
 * immutable and `superficie_calculee_parcelle` / `updated_at_parcelle` are
 * refreshed by the database trigger (area in EPSG:29702), never by the API.
 *
 * - a body without any known field (or an empty body) yields
 *   `400 no fields to update`;
 * - the geometry may be sent as `geom_parcelle` or `geometry`; an object with
 *   a `type` must be `MultiPolygon` or the response is
 *   `400 geometry type must be MultiPolygon`. It is stored with
 *   `ST_SetSRID(ST_GeomFromGeoJSON($n), 4326)`;
 * - `404 parcelle not found` when the row does not exist.
 *
 * Responds `200` with the updated row and its GeoJSON geometry.
 *
 * @async
 * @param {import('express').Request & { params: { id: string }, body: import('../types/entities.js').ParcelleUpdateInput }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const geomInput = body.geom_parcelle || body.geometry;
    const values = [];
    const sets = [];

    if (body.superficie_declaree_parcelle !== undefined) { values.push(body.superficie_declaree_parcelle); sets.push(`superficie_declaree_parcelle = $${values.length}`); }
    if (body.prix_parcelle !== undefined) { values.push(body.prix_parcelle); sets.push(`prix_parcelle = $${values.length}`); }
    if (body.statut_juridique_parcelle !== undefined) { values.push(body.statut_juridique_parcelle); sets.push(`statut_juridique_parcelle = $${values.length}`); }
    if (body.reference_titre_parcelle !== undefined) { values.push(body.reference_titre_parcelle); sets.push(`reference_titre_parcelle = $${values.length}`); }
    if (body.methode_leve_parcelle !== undefined) { values.push(body.methode_leve_parcelle); sets.push(`methode_leve_parcelle = $${values.length}`); }
    if (body.precision_cm_parcelle !== undefined) { values.push(body.precision_cm_parcelle); sets.push(`precision_cm_parcelle = $${values.length}`); }
    if (body.date_leve_parcelle !== undefined) { values.push(body.date_leve_parcelle); sets.push(`date_leve_parcelle = $${values.length}`); }
    if (body.litige_parcelle !== undefined) { values.push(body.litige_parcelle); sets.push(`litige_parcelle = $${values.length}`); }
    if (body.score_securite_parcelle !== undefined) { values.push(body.score_securite_parcelle); sets.push(`score_securite_parcelle = $${values.length}`); }
    if (body.code_statut !== undefined) { values.push(body.code_statut); sets.push(`code_statut = $${values.length}`); }
    if (body.numero_compte !== undefined) { values.push(body.numero_compte); sets.push(`numero_compte = $${values.length}`); }
    if (geomInput !== undefined) {
      if (typeof geomInput === "object" && geomInput.type && geomInput.type !== "MultiPolygon") {
        return res.status(400).json({ error: "geometry type must be MultiPolygon" });
      }
      const geomJson = typeof geomInput === "string" ? geomInput : JSON.stringify(geomInput);
      values.push(geomJson);
      sets.push(`geom_parcelle = ST_SetSRID(ST_GeomFromGeoJSON($${values.length}), 4326)`);
    }

    if (sets.length === 0) {
      return res.status(400).json({ error: "no fields to update" });
    }

    values.push(id);
    const query = `UPDATE parcelle SET ${sets.join(", ")} WHERE numero_parcelle = $${values.length} RETURNING numero_parcelle`;
    const result = await pool.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "parcelle not found" });
    }

    const parcelleRes = await pool.query(
      `SELECT numero_parcelle, superficie_calculee_parcelle, superficie_declaree_parcelle, prix_parcelle,
              statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
              precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
              created_at_parcelle, updated_at_parcelle, code_statut, numero_compte
       FROM parcelle WHERE numero_parcelle = $1`,
      [id]
    );
    const parcelle = parcelleRes.rows[0];
    parcelle.geom_parcelle = await getParcelleGeoJson(pool, id);
    return res.status(200).json({ message: "parcelle updated successfully", data: parcelle });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Delete a parcel by its primary key.
 *
 * Dependent `fournir` rows are removed by the `ON DELETE CASCADE` foreign key.
 * Responds `404 parcelle not found` when the row does not exist, otherwise
 * `200` with the deleted identifier.
 *
 * @async
 * @param {import('express').Request & { params: { id: string } }} req `req.params.id` is `numero_parcelle`.
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM parcelle WHERE numero_parcelle = $1 RETURNING numero_parcelle`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "parcelle not found" });
    }
    return res.status(200).json({ message: "parcelle deleted successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};
