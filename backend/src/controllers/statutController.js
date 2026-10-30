/**
 * Controller for statut operations.
 *
 * Handles the `statut` table (parcel statuses: `disponible`, `reserve`,
 * `vendu`). The table is pre-seeded by `db/schema.sql`; the primary key is the
 * status code itself. Responses use the `{ message, data }` / `{ error }`
 * envelope. See {@link import('../types/entities.js').Statut}.
 *
 * @module controllers/statut
 */
import pool from "../config/db.js";

/**
 * Columns accepted by the `orderBy` query parameter of {@link getAll}.
 * Any other value is ignored, in which case no `ORDER BY` clause is added
 * (protects against SQL injection through the sort column).
 *
 * @type {string[]}
 */
const ALLOWED_ORDER_COLUMNS = ["code_statut", "libelle_statut"];

/**
 * Create a parcel status.
 *
 * `code_statut`, `libelle_statut` and `couleur_statut` are mandatory; if one
 * is missing/falsy the handler returns `400` with the "… are required"
 * message. The database enforces the primary key uniqueness on `code_statut`
 * and allows any `VARCHAR(7)` colour (no format check at this layer).
 * Responds `201` with the created row.
 *
 * @async
 * @param {import('express').Request & { body: import('../types/entities.js').StatutInput }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const create = async (req, res) => {
  try {
    const { code_statut, libelle_statut, couleur_statut } = req.body;
    if (!code_statut || !libelle_statut || !couleur_statut) {
      return res.status(400).json({ error: "code_statut, libelle_statut and couleur_statut are required" });
    }
    const result = await pool.query(
      `INSERT INTO statut (code_statut, libelle_statut, couleur_statut)
       VALUES ($1, $2, $3)
       RETURNING code_statut, libelle_statut, couleur_statut`,
      [code_statut, libelle_statut, couleur_statut]
    );
    return res.status(201).json({ message: "statut created successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Fetch a single status by its primary key.
 *
 * Responds `404 statut not found` when no row matches the `:id` route
 * parameter, otherwise `200` with the row.
 *
 * @async
 * @param {import('express').Request & { params: { id: string } }} req `req.params.id` is `code_statut`.
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const getOne = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT code_statut, libelle_statut, couleur_statut FROM statut WHERE code_statut = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "statut not found" });
    }
    return res.status(200).json({ message: "statut fetched successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * List every status, with optional server-side sorting.
 *
 * Sorting is opt-in and restricted to {@link ALLOWED_ORDER_COLUMNS}: when
 * `orderBy` is missing or not whitelisted, rows are returned in an arbitrary
 * (database) order. `orderDir` only sorts descending when it equals `desc`
 * (case-sensitive); any other value sorts ascending.
 *
 * @async
 * @param {import('express').Request & { query: { orderBy?: string, orderDir?: "asc"|"desc" } }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const getAll = async (req, res) => {
  try {
    const { orderBy, orderDir } = req.query;
    let query = `SELECT code_statut, libelle_statut, couleur_statut FROM statut`;
    if (orderBy && ALLOWED_ORDER_COLUMNS.includes(orderBy)) {
      const dir = orderDir === "desc" ? "DESC" : "ASC";
      query += ` ORDER BY ${orderBy} ${dir}`;
    }
    const result = await pool.query(query, []);
    return res.status(200).json({ message: "statuts fetched successfully", data: result.rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Partially update a status.
 *
 * The update is `COALESCE`-based: every column is set to
 * `COALESCE($n, current_value)`, so a field that is missing, `null`, empty or
 * otherwise falsy keeps its current value. Sending an empty body therefore
 * succeeds and returns the row unchanged. The primary key `code_statut` is
 * not updatable and is read from the `:id` route parameter only. Responds
 * `404 statut not found` when the row does not exist, otherwise `200` with
 * the row.
 *
 * @async
 * @param {import('express').Request & { params: { id: string }, body: import('../types/entities.js').StatutInput }} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { libelle_statut, couleur_statut } = req.body;
    const result = await pool.query(
      `UPDATE statut SET libelle_statut = COALESCE($1, libelle_statut), couleur_statut = COALESCE($2, couleur_statut)
       WHERE code_statut = $3 RETURNING code_statut, libelle_statut, couleur_statut`,
      [libelle_statut || null, couleur_statut || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "statut not found" });
    }
    return res.status(200).json({ message: "statut updated successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

/**
 * Delete a status by its primary key.
 *
 * Fails with `500` if parcels still reference the code (`parcelle.code_statut`
 * has no cascade rule). Responds `404 statut not found` when the row does not
 * exist, otherwise `200` with the deleted identifier.
 *
 * @async
 * @param {import('express').Request & { params: { id: string } }} req `req.params.id` is `code_statut`.
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM statut WHERE code_statut = $1 RETURNING code_statut`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "statut not found" });
    }
    return res.status(200).json({ message: "statut deleted successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};
