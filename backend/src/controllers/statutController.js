/**
 * Controller for statut operations.
 */
import pool from "../config/db.js";

const ALLOWED_ORDER_COLUMNS = ["code_statut", "libelle_statut"];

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
