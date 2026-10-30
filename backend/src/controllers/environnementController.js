/**
 * Controller for environnement operations.
 */
import pool from "../config/db.js";

const ALLOWED_ORDER_COLUMNS = ["numero_environnement", "nom_environnement", "categorie_environnement", "type_environnement"];

export const create = async (req, res) => {
  try {
    const { nom_environnement, categorie_environnement, type_environnement, niveau_environnement } = req.body;
    if (!nom_environnement || !categorie_environnement || !type_environnement) {
      return res.status(400).json({ error: "nom_environnement, categorie_environnement and type_environnement are required" });
    }
    const result = await pool.query(
      `INSERT INTO environnement (nom_environnement, categorie_environnement, type_environnement, niveau_environnement)
       VALUES ($1, $2, $3, $4)
       RETURNING numero_environnement, nom_environnement, categorie_environnement, type_environnement, niveau_environnement`,
      [nom_environnement, categorie_environnement, type_environnement, niveau_environnement || null]
    );
    return res.status(201).json({ message: "environnement created successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

export const getOne = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT numero_environnement, nom_environnement, categorie_environnement, type_environnement, niveau_environnement
       FROM environnement WHERE numero_environnement = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "environnement not found" });
    }
    return res.status(200).json({ message: "environnement fetched successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

export const getAll = async (req, res) => {
  try {
    const { orderBy, orderDir } = req.query;
    let query = `SELECT numero_environnement, nom_environnement, categorie_environnement, type_environnement, niveau_environnement FROM environnement`;
    if (orderBy && ALLOWED_ORDER_COLUMNS.includes(orderBy)) {
      const dir = orderDir === "desc" ? "DESC" : "ASC";
      query += ` ORDER BY ${orderBy} ${dir}`;
    }
    const result = await pool.query(query, []);
    return res.status(200).json({ message: "environnements fetched successfully", data: result.rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom_environnement, categorie_environnement, type_environnement, niveau_environnement } = req.body;
    const result = await pool.query(
      `UPDATE environnement SET nom_environnement = COALESCE($1, nom_environnement), categorie_environnement = COALESCE($2, categorie_environnement),
           type_environnement = COALESCE($3, type_environnement), niveau_environnement = COALESCE($4, niveau_environnement)
       WHERE numero_environnement = $5 RETURNING numero_environnement, nom_environnement, categorie_environnement, type_environnement, niveau_environnement`,
      [nom_environnement || null, categorie_environnement || null, type_environnement || null, niveau_environnement || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "environnement not found" });
    }
    return res.status(200).json({ message: "environnement updated successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM environnement WHERE numero_environnement = $1 RETURNING numero_environnement`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "environnement not found" });
    }
    return res.status(200).json({ message: "environnement deleted successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};
