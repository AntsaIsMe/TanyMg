/**
 * Controller for fournir operations with composite keys.
 *
 * Handles the `fournir` join table, which links a parcel to an environmental
 * feature together with their distance. The primary key is composite
 * (`numero_parcelle`, `numero_environnement`), so every single-row operation
 * takes both values from the route path. Responses use the
 * `{ message, data }` / `{ error }` envelope. See
 * {@link import('../types/entities.js').Fournir}.
 *
 * @module controllers/fournir
 */
import pool from "../config/db.js";

/**
 * Check whether a row with the given value exists in a table.
 *
 * Used to turn a violated foreign key into a readable `404` before the insert.
 * The table and column names are interpolated into the SQL string (they are
 * only ever called with hard-coded identifiers from this module); the value
 * itself is always passed as the `$1` parameter.
 *
 * @param {import('pg').Pool | import('pg').PoolClient} client Pool or checked-out client used to run the query.
 * @param {string} table Table name (hard-coded by the caller).
 * @param {string} column Column name (hard-coded by the caller).
 * @param {string|number} value Value to look for.
 * @returns {Promise<boolean>} `true` when at least one matching row exists.
 */
async function checkExists(client, table, column, value) {
  const res = await client.query(`SELECT 1 FROM ${table} WHERE ${column} = $1`, [value]);
  return res.rowCount > 0;
}

/**
 * Create a parcelle/environnement relation.
 *
 * Both parts of the composite key are mandatory (`numero_parcelle`,
 * `numero_environnement`); a missing one returns `400` with the "… are
 * required" message. Before inserting, the handler verifies that the parcel
 * (`404 parcelle not found`) and the environmental feature
 * (`404 environnement not found`) exist, so the client gets a readable error
 * instead of a foreign-key failure. `distance_fournir` is optional and stored
 * as `NULL` when omitted/falsy (`0` is therefore stored as `NULL`); when
 * provided it must be `>= 0`. A duplicate pair violates the composite primary
 * key and ends up as a `500`. Responds `201` with the created row.
 *
 * @async
 * @param {import('express').Request & { body: import('../types/entities.js').FournirInput }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const create = async (req, res) => {
  try {
    const { numero_parcelle, numero_environnement, distance_fournir } = req.body;
    if (!numero_parcelle || !numero_environnement) {
      return res.status(400).json({ error: "numero_parcelle and numero_environnement are required" });
    }

    const parcelleExists = await checkExists(pool, "parcelle", "numero_parcelle", numero_parcelle);
    if (!parcelleExists) {
      return res.status(404).json({ error: "parcelle not found" });
    }
    const envExists = await checkExists(pool, "environnement", "numero_environnement", numero_environnement);
    if (!envExists) {
      return res.status(404).json({ error: "environnement not found" });
    }

    const result = await pool.query(
      `INSERT INTO fournir (numero_parcelle, numero_environnement, distance_fournir)
       VALUES ($1, $2, $3)
       RETURNING numero_parcelle, numero_environnement, distance_fournir`,
      [numero_parcelle, numero_environnement, distance_fournir || null]
    );
    return res.status(201).json({ message: "fournir created successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Fetch a single relation identified by its composite key.
 *
 * Both `req.params.numero_parcelle` and `req.params.numero_environnement` are
 * used in the `WHERE` clause. Responds `404 fournir not found` when the pair
 * does not exist, otherwise `200` with the row.
 *
 * @async
 * @param {import('express').Request & { params: { numero_parcelle: string, numero_environnement: string } }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const getOne = async (req, res) => {
  try {
    const { numero_parcelle, numero_environnement } = req.params;
    const result = await pool.query(
      `SELECT numero_parcelle, numero_environnement, distance_fournir FROM fournir WHERE numero_parcelle = $1 AND numero_environnement = $2`,
      [numero_parcelle, numero_environnement]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "fournir not found" });
    }
    return res.status(200).json({ message: "fournir fetched successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * List every parcelle/environnement relation.
 *
 * No filtering or client-side sorting is supported: rows are always ordered by
 * `numero_parcelle` then `numero_environnement`. Responds `200` with the full
 * list.
 *
 * @async
 * @param {import('express').Request} req Unused.
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const getAll = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT numero_parcelle, numero_environnement, distance_fournir FROM fournir ORDER BY numero_parcelle, numero_environnement`
    );
    return res.status(200).json({ message: "fournir relations fetched successfully", data: result.rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Update the distance of an existing relation.
 *
 * Only `distance_fournir` is updatable; the composite key is immutable and
 * read from the route path. `distance_fournir` is mandatory here
 * (`undefined` → `400 distance_fournir is required`), accepts `null` to clear
 * it, and must be `>= 0` when it is a number. Responds `404 fournir not found`
 * when the pair does not exist, otherwise `200` with the updated row.
 *
 * @async
 * @param {import('express').Request & { params: { numero_parcelle: string, numero_environnement: string }, body: import('../types/entities.js').FournirInput }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const update = async (req, res) => {
  try {
    const { numero_parcelle, numero_environnement } = req.params;
    const { distance_fournir } = req.body;
    if (distance_fournir === undefined) {
      return res.status(400).json({ error: "distance_fournir is required" });
    }
    const result = await pool.query(
      `UPDATE fournir SET distance_fournir = $1 WHERE numero_parcelle = $2 AND numero_environnement = $3
       RETURNING numero_parcelle, numero_environnement, distance_fournir`,
      [distance_fournir, numero_parcelle, numero_environnement]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "fournir not found" });
    }
    return res.status(200).json({ message: "fournir updated successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Delete a relation identified by its composite key.
 *
 * Responds `404 fournir not found` when the pair does not exist, otherwise
 * `200` with the deleted key.
 *
 * @async
 * @param {import('express').Request & { params: { numero_parcelle: string, numero_environnement: string } }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const remove = async (req, res) => {
  try {
    const { numero_parcelle, numero_environnement } = req.params;
    const result = await pool.query(
      `DELETE FROM fournir WHERE numero_parcelle = $1 AND numero_environnement = $2 RETURNING numero_parcelle, numero_environnement`,
      [numero_parcelle, numero_environnement]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "fournir not found" });
    }
    return res.status(200).json({ message: "fournir deleted successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};
