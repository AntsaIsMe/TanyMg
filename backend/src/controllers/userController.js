import bcrypt from "bcrypt";
import pool from "../config/db.js";

async function getAccountWithRole(id) {
  const result = await pool.query(
    `SELECT c.*, r.libelle as role_compte
     FROM compte c
     JOIN role r ON c.code_role = r.code_role
     WHERE c.numero_compte = $1`,
    [id]
  );
  return result.rows[0];
}

export const create = async (req, res) => {
  try {
    const { nom_compte, telephone_compte, password_compte, code_role, adresse, cin_recto, cin_verso } = req.body;

    if (!nom_compte || !telephone_compte || !password_compte || !code_role) {
      return res.status(400).json({ error: "Missing required fields: nom_compte, telephone_compte, password_compte, code_role" });
    }

    const existingRoleCheck = await pool.query(
      `SELECT 1 FROM compte WHERE telephone_compte = $1 AND code_role = $2`,
      [telephone_compte, code_role]
    );

    if (existingRoleCheck.rowCount > 0) {
      return res.status(400).json({ error: "Un compte avec ce numéro et ce rôle existe déjà." });
    }

    const existingAccounts = await pool.query(
      `SELECT password_compte FROM compte WHERE telephone_compte = $1`,
      [telephone_compte]
    );

    for (const account of existingAccounts.rows) {
      const passwordMatch = await bcrypt.compare(password_compte, account.password_compte);
      if (passwordMatch) {
        return res.status(409).json({
          error: "Ce mot de passe est déjà utilisé pour ce numéro. Veuillez vous connecter.",
          redirect: "/login"
        });
      }
    }

    const hash = await bcrypt.hash(password_compte, 10);

    const result = await pool.query(
      `INSERT INTO compte (nom_compte, telephone_compte, password_compte, code_role, adresse, cin_recto, cin_verso)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [nom_compte, telephone_compte, hash, code_role, adresse, cin_recto, cin_verso]
    );

    const { password_compte: _, ...publicCompte } = result.rows[0];
    res.status(201).json({
      message: "Compte créé avec succès",
      data: publicCompte
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getOne = async (req, res) => {
  try {
    const { id } = req.params;
    const compte = await getAccountWithRole(id);

    if (!compte) {
      return res.status(404).json({ error: "Compte introuvable" });
    }

    const { password_compte, ...publicCompte } = compte;
    res.status(200).json({
      message: "Compte récupéré avec succès",
      data: publicCompte
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAll = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, r.libelle as role_compte
       FROM compte c
       JOIN role r ON c.code_role = r.code_role
       ORDER BY c.created_at_compte DESC`
    );

    const publicAccounts = result.rows.map(({ password_compte, ...rest }) => rest);
    res.status(200).json({
      message: "Liste des comptes récupérée",
      data: publicAccounts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { adresse, cin_recto, cin_verso, verifie } = req.body;

    if (!id) return res.status(400).json({ error: "ID requis" });

    const updates = [];
    const values = [];
    let idx = 1;

    if (adresse !== undefined) { updates.push(`adresse = $${idx++}`); values.push(adresse); }
    if (cin_recto !== undefined) { updates.push(`cin_recto = $${idx++}`); values.push(cin_recto); }
    if (cin_verso !== undefined) { updates.push(`cin_verso = $${idx++}`); values.push(cin_verso); }
    if (verifie !== undefined) { updates.push(`verifie = $${idx++}`); values.push(verifie); }

    if (updates.length === 0) {
      return res.status(400).json({ error: "Aucun champ à mettre à jour" });
    }

    values.push(id);
    const query = `UPDATE compte SET ${updates.join(", ")} WHERE numero_compte = $${idx} RETURNING *`;

    const result = await pool.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Compte introuvable" });
    }

    const { password_compte, ...publicCompte } = result.rows[0];
    res.status(200).json({
      message: "Compte mis à jour avec succès",
      data: publicCompte
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM compte WHERE numero_compte = $1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Compte introuvable" });
    }

    res.status(200).json({ message: "Compte supprimé avec succès" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
