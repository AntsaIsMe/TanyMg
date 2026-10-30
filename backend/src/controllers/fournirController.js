/**
 * Controller for fournir operations with composite keys.
 */
import pool from "../config/db.js";

export const create = async (req, res) => {
  try {
    const { numero_parcelle, numero_environnement, distance_fournir } = req.body;
    if (!numero_parcelle || !numero_environnement) {
      return res.status(400).json({ error: "numero_parcelle and numero_environnement are required" });
    }
    const result = await pool.query(
      `INSERT INTO fournir (numero_parcelle, numero_environnement, distance_fournir)
       VALUES ($1, $2, $3)
       RETURNING numero_parcelle, numero_environnement, distance_fournir`,
      [numero_parcelle, numero_environnement, distance_fournir || null]
    );
    return res.status(201).json({ message: "fournir created successfully", data: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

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
    return res.status(500).json({ error: error.message });
  }
};

export const getAll = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT numero_parcelle, numero_environnement, distance_fournir FROM fournir ORDER BY numero_parcelle, numero_environnement`
    );
    return res.status(200).json({ message: "fournir relations fetched successfully", data: result.rows });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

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
    return res.status(500).json({ error: error.message });
  }
};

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
    return res.status(500).json({ error: error.message });
  }
};
