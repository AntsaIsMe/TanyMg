/**
 * Controller for parcelle operations.
 */
import pool from "../config/db.js";

const ALLOWED_ORDER_COLUMNS = ["numero_parcelle", "prix_parcelle", "code_statut", "created_at_parcelle"];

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
