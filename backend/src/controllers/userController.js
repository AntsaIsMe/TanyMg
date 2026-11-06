import fs from "node:fs/promises";
import bcrypt from "bcrypt";
import pool from "../config/db.js";
import {
  removeCompteCin,
  removeCompteDirectory,
  saveCompteCin,
} from "../services/compteStorage.js";

function parseBoolean(value) {
  if (value === undefined) return undefined;
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  return null;
}

async function discardSavedFiles(absolutePaths) {
  for (const absolutePath of absolutePaths) {
    await fs.unlink(absolutePath).catch(() => {});
  }
}

async function saveCinFiles(files, numeroCompte) {
  const saved = { recto: null, verso: null, absolutePaths: [] };

  try {
    for (const [side, field] of [
      ["recto", "cin_recto"],
      ["verso", "cin_verso"],
    ]) {
      const file = files?.[field]?.[0];
      if (!file) continue;

      const result = await saveCompteCin(file, numeroCompte, side);
      saved[side] = result.relativePath;
      saved.absolutePaths.push(result.absolutePath);
    }
    return saved;
  } catch (error) {
    await discardSavedFiles(saved.absolutePaths);
    throw error;
  }
}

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
  let client;
  let saved = null;
  let committed = false;

  try {
    const { nom_compte, telephone_compte, password_compte, code_role, adresse } = req.body;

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

    client = await pool.connect();
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO compte (nom_compte, telephone_compte, password_compte, code_role, adresse, cin_recto, cin_verso)
       VALUES ($1, $2, $3, $4, $5, NULL, NULL)
       RETURNING *`,
      [nom_compte, telephone_compte, hash, code_role, adresse]
    );

    const compte = result.rows[0];
    saved = await saveCinFiles(req.files, compte.numero_compte);

    if (saved.recto || saved.verso) {
      await client.query(
        `UPDATE compte SET cin_recto = $1, cin_verso = $2 WHERE numero_compte = $3`,
        [saved.recto, saved.verso, compte.numero_compte]
      );
      compte.cin_recto = saved.recto;
      compte.cin_verso = saved.verso;
    }

    await client.query("COMMIT");
    committed = true;

    const { password_compte: _, ...publicCompte } = compte;
    return res.status(201).json({
      message: "Compte créé avec succès",
      data: publicCompte
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }
    if (!committed && saved) {
      await discardSavedFiles(saved.absolutePaths);
    }
    return res.status(500).json({ error: error.message });
  } finally {
    client?.release();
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
  let saved = null;
  let updated = false;

  try {
    const { id } = req.params;
    const { adresse, verifie } = req.body;

    if (!id) return res.status(400).json({ error: "ID requis" });

    const parsedVerifie = parseBoolean(verifie);
    if (parsedVerifie === null) {
      return res.status(400).json({ error: "verifie doit valoir true ou false" });
    }

    const existing = await pool.query(
      `SELECT cin_recto, cin_verso FROM compte WHERE numero_compte = $1`,
      [id]
    );

    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "Compte introuvable" });
    }

    const hasFiles = Boolean(
      req.files?.cin_recto?.[0] || req.files?.cin_verso?.[0]
    );

    if (adresse === undefined && verifie === undefined && !hasFiles) {
      return res.status(400).json({ error: "Aucun champ à mettre à jour" });
    }

    saved = await saveCinFiles(req.files, id);

    const updates = [];
    const values = [];
    let idx = 1;

    if (adresse !== undefined) { updates.push(`adresse = $${idx++}`); values.push(adresse); }
    if (parsedVerifie !== undefined) { updates.push(`verifie = $${idx++}`); values.push(parsedVerifie); }
    if (saved.recto) { updates.push(`cin_recto = $${idx++}`); values.push(saved.recto); }
    if (saved.verso) { updates.push(`cin_verso = $${idx++}`); values.push(saved.verso); }

    values.push(id);
    const result = await pool.query(
      `UPDATE compte SET ${updates.join(", ")} WHERE numero_compte = $${idx} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      await discardSavedFiles(saved.absolutePaths);
      return res.status(404).json({ error: "Compte introuvable" });
    }

    updated = true;

    if (saved.recto && existing.rows[0].cin_recto) {
      await removeCompteCin(existing.rows[0].cin_recto);
    }
    if (saved.verso && existing.rows[0].cin_verso) {
      await removeCompteCin(existing.rows[0].cin_verso);
    }

    const { password_compte, ...publicCompte } = result.rows[0];
    res.status(200).json({
      message: "Compte mis à jour avec succès",
      data: publicCompte
    });
  } catch (error) {
    if (saved && !updated) {
      await discardSavedFiles(saved.absolutePaths);
    }
    res.status(500).json({ error: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM compte WHERE numero_compte = $1 RETURNING numero_compte",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Compte introuvable" });
    }

    await removeCompteDirectory(id);

    res.status(200).json({ message: "Compte supprimé avec succès" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
