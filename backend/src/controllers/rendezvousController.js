import pool from "../config/db.js";
import { parseInstant } from "../services/demandeTime.js";

const STATUTS_RDV = new Set(["planifie", "effectue", "annule", "absent"]);

function sendRendezVousError(res, error) {
  if (error?.status) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error("Identifiant de rendez-vous invalide.");
    error.status = 400;
    throw error;
  }
  return id;
}

function readBoolean(value) {
  if (value === undefined) return undefined;
  if (value === true || value === "true" || value === 1) return true;
  if (value === false || value === "false" || value === 0) return false;
  const error = new Error("journee_entiere doit etre un booleen.");
  error.status = 400;
  throw error;
}

function readDate(value, label) {
  if (value === undefined) return undefined;
  if (value === null || String(value).trim() === "") {
    const error = new Error(`${label} est invalide.`);
    error.status = 400;
    throw error;
  }
  const date = parseInstant(value);
  if (!date) {
    const error = new Error(`${label} est invalide.`);
    error.status = 400;
    throw error;
  }
  return date;
}

function readPoint(value) {
  if (value === undefined) return undefined;
  if (value === null || String(value).trim() === "") return null;
  const text = String(value).trim();
  if (text.length > 500) {
    const error = new Error("Le point de rendez-vous ne doit pas depasser 500 caracteres.");
    error.status = 400;
    throw error;
  }
  return text;
}

const RDV_SELECT = `
  SELECT r.numero_rdv,
         r.numero_demande,
         r.debut_rdv,
         r.fin_rdv,
         r.journee_entiere,
         r.point_rdv,
         r.statut_rdv,
         r.created_at_rdv,
         r.updated_at_rdv,
         d.code_demande,
         d.type_demande,
         d.numero_parcelle,
         d.numero_acheteur,
         d.numero_vendeur,
         a.nom_compte AS acheteur_nom_compte,
         v.nom_compte AS vendeur_nom_compte
    FROM rendez_vous r
    JOIN demande d ON d.numero_demande = r.numero_demande
    JOIN compte a ON a.numero_compte = d.numero_acheteur
    JOIN compte v ON v.numero_compte = d.numero_vendeur
`;

export const getAll = async (req, res) => {
  try {
    const statut = req.query.statut ? String(req.query.statut).trim() : null;
    if (statut && !STATUTS_RDV.has(statut)) {
      return res.status(400).json({ error: "Statut de rendez-vous inconnu." });
    }

    const values = [];
    let where = "";
    if (statut) {
      values.push(statut);
      where = `WHERE r.statut_rdv = $${values.length}`;
    }

    const result = await pool.query(
      `${RDV_SELECT} ${where} ORDER BY r.debut_rdv DESC, r.numero_rdv DESC`,
      values
    );

    return res.status(200).json({
      message: "rendez-vous fetched successfully",
      data: result.rows,
    });
  } catch (error) {
    return sendRendezVousError(res, error);
  }
};

export const getOne = async (req, res) => {
  try {
    const numero = parseId(req.params.id);
    const result = await pool.query(`${RDV_SELECT} WHERE r.numero_rdv = $1`, [numero]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Rendez-vous introuvable." });
    }
    return res.status(200).json({
      message: "rendez-vous fetched successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return sendRendezVousError(res, error);
  }
};

export const update = async (req, res) => {
  try {
    const numero = parseId(req.params.id);
    const existing = await pool.query(
      `SELECT numero_rdv, debut_rdv, fin_rdv, journee_entiere, point_rdv, statut_rdv
         FROM rendez_vous
        WHERE numero_rdv = $1`,
      [numero]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "Rendez-vous introuvable." });
    }

    const current = existing.rows[0];
    const debut = readDate(req.body?.debut_rdv ?? req.body?.debut, "L'heure de debut");
    const fin = readDate(req.body?.fin_rdv ?? req.body?.fin, "L'heure de fin");
    const point = readPoint(req.body?.point_rdv);
    const journee = readBoolean(req.body?.journee_entiere);

    if (req.body?.statut_rdv !== undefined && !STATUTS_RDV.has(String(req.body.statut_rdv))) {
      return res.status(400).json({ error: "Statut de rendez-vous inconnu." });
    }

    const nextDebut = debut ?? new Date(current.debut_rdv);
    const nextFin = fin ?? new Date(current.fin_rdv);
    if (nextFin <= nextDebut) {
      return res.status(400).json({ error: "L'heure de fin doit suivre l'heure de debut." });
    }

    const result = await pool.query(
      `UPDATE rendez_vous
          SET debut_rdv = $1,
              fin_rdv = $2,
              journee_entiere = COALESCE($3, journee_entiere),
              point_rdv = $4,
              statut_rdv = COALESCE($5, statut_rdv)
        WHERE numero_rdv = $6
        RETURNING numero_rdv, numero_demande, debut_rdv, fin_rdv, journee_entiere,
                  point_rdv, statut_rdv, created_at_rdv, updated_at_rdv`,
      [
        nextDebut,
        nextFin,
        journee === undefined ? null : journee,
        point === undefined ? current.point_rdv : point,
        req.body?.statut_rdv ?? null,
        numero,
      ]
    );

    return res.status(200).json({
      message: "rendez-vous updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return sendRendezVousError(res, error);
  }
};
