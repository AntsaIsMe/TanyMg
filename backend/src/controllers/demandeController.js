import pool from "../config/db.js";
import {
  DemandeError,
  STATUTS_ACTIFS,
  STATUTS_DEMANDE_SET,
  assignerAdmin,
  canAccessDemande,
  getCompte,
  getDemandeDetail,
  getDemandeRow,
  listDemandes,
  messageApresAction,
  notifierAnnulation,
  notifierNouvelleDemande,
  notifierRefus,
  VENTE_STATUT_PUBLIEE,
} from "../services/demandeService.js";
import {
  DisponibiliteError,
  countDisponibilites,
  insertDisponibilites,
  normalizeDisponibilites,
} from "../services/demandeDisponibilites.js";
import { DemandeTimeError, parseInstant } from "../services/demandeTime.js";
import {
  NOTIFICATION_TYPES,
  creerNotification,
  notifierParties,
} from "../services/demandeNotifications.js";

const TYPE_DEMANDES = new Set(["visite", "achat"]);
const ROLES_DEMANDES = new Set(["acheteur", "vendeur"]);

class DemandeHttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "DemandeHttpError";
    this.status = status;
  }
}

function sendDemandeError(res, error) {
  if (
    error instanceof DemandeError ||
    error instanceof DemandeHttpError ||
    error instanceof DisponibiliteError ||
    error instanceof DemandeTimeError
  ) {
    return res.status(error.status || 400).json({ error: error.message });
  }

  if (error?.code === "23P01") {
    return res.status(409).json({
      error: "Ces disponibilites chevauchent un creneau deja enregistre.",
    });
  }
  if (error?.code === "23505") {
    if (error.constraint === "rendez_vous_numero_demande_key") {
      return res.status(409).json({
        error: "Un rendez-vous existe deja pour cette demande.",
      });
    }
    if (error.constraint === "demande_active_unique") {
      return res.status(409).json({
        error: "Une demande active existe deja pour cette parcelle et ce type.",
      });
    }
    return res.status(409).json({
      error: "Un enregistrement equivalent existe deja.",
    });
  }
  if (error?.code === "23503") {
    return res.status(400).json({ error: "Une reference liee a la demande est introuvable." });
  }
  if (error?.code === "22P02") {
    return res.status(400).json({ error: "Une valeur fournie est invalide." });
  }

  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new DemandeHttpError("Identifiant de demande invalide.");
  }
  return id;
}

function parseStatuts(value) {
  if (value === undefined || value === null) return null;

  const list = Array.isArray(value)
    ? value
    : String(value)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

  if (list.length === 0) return null;

  for (const statut of list) {
    if (!STATUTS_DEMANDE_SET.has(statut)) {
      throw new DemandeHttpError("Statut de demande inconnu.");
    }
  }
  return list;
}

function parseSearch(value) {
  if (value === undefined || value === null) return null;

  const text = String(value).trim();
  if (!text) return null;
  if (text.length > 100) {
    throw new DemandeHttpError("La recherche ne doit pas depasser 100 caracteres.");
  }
  return text;
}

function optionalText(value, { label, max = 2000, required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) throw new DemandeHttpError(`${label} est requis.`);
    return null;
  }

  const text = String(value).trim();
  if (!text) {
    if (required) throw new DemandeHttpError(`${label} est requis.`);
    return null;
  }
  if (text.length > max) {
    throw new DemandeHttpError(`${label} ne doit pas depasser ${max} caracteres.`);
  }
  return text;
}

function optionalInstant(value, label) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }

  const date = parseInstant(value);
  if (!date) {
    throw new DemandeHttpError(`${label} est invalide.`);
  }
  return date;
}

function parseOptionalPrice(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }

  const price = Number(String(value).replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(price) || price < 0) {
    throw new DemandeHttpError("Le prix convenu doit etre un nombre positif.");
  }
  return price;
}

function requireAdmin(viewer) {
  if (viewer?.role_compte !== "ADMIN") {
    throw new DemandeHttpError("Acces reserve a un administrateur.", 403);
  }
}

function requireUser(viewer) {
  if (viewer?.role_compte !== "USER") {
    throw new DemandeHttpError("Seul un compte utilisateur peut creer une demande.", 403);
  }
}

function assertParticipant(row, viewer) {
  if (!canAccessDemande(row, viewer)) {
    throw new DemandeHttpError("Vous n'avez pas acces a cette demande.", 403);
  }
}

function assertActive(row) {
  if (!STATUTS_ACTIFS.includes(row.code_statut_demande)) {
    throw new DemandeHttpError("Cette demande n'est plus active.", 409);
  }
}

async function detailResponse(numeroDemande) {
  const detail = await getDemandeDetail(pool, numeroDemande);
  if (!detail) {
    throw new DemandeHttpError("Demande introuvable.", 404);
  }
  return detail;
}

export const create = async (req, res) => {
  const client = await pool.connect();

  try {
    requireUser(req.auth);

    const numeroParcelle = optionalText(req.body?.numero_parcelle, {
      label: "La parcelle",
      max: 30,
      required: true,
    });
    const typeDemande = String(req.body?.type_demande || "").trim();
    if (!TYPE_DEMANDES.has(typeDemande)) {
      throw new DemandeHttpError("Le type de demande doit etre 'visite' ou 'achat'.");
    }
    const message = optionalText(req.body?.message_demande, {
      label: "Le message",
      max: 2000,
    });

    await client.query("BEGIN");

    const compte = await getCompte(client, req.auth.numero_compte);
    if (!compte) {
      throw new DemandeHttpError("Compte introuvable.", 401);
    }
    if (!compte.verifie) {
      throw new DemandeHttpError("Votre compte doit etre verifie avant de reserver.", 403);
    }

    const parcelleResult = await client.query(
      `SELECT p.numero_parcelle,
              p.code_statut,
              p.numero_compte,
              p.prix_parcelle,
              v.code_statut_vente
         FROM parcelle p
         LEFT JOIN vente v
           ON v.numero_parcelle = p.numero_parcelle
          AND v.code_statut_vente <> 'conclue'
        WHERE p.numero_parcelle = $1
        ORDER BY v.numero_vente DESC NULLS LAST
        LIMIT 1`,
      [numeroParcelle]
    );
    const parcelle = parcelleResult.rows[0];
    if (!parcelle) {
      throw new DemandeHttpError("Parcelle introuvable.", 404);
    }
    if (parcelle.code_statut !== "disponible") {
      throw new DemandeHttpError("Cette parcelle n'est pas disponible.", 409);
    }
    if (parcelle.code_statut_vente !== VENTE_STATUT_PUBLIEE) {
      throw new DemandeHttpError("Cette parcelle n'est pas publiee a la vente.", 409);
    }
    if (parcelle.numero_compte === req.auth.numero_compte) {
      throw new DemandeHttpError("Vous ne pouvez pas reserver votre propre parcelle.", 409);
    }

    const existing = await client.query(
      `SELECT 1
         FROM demande
        WHERE numero_acheteur = $1
          AND numero_parcelle = $2
          AND type_demande = $3
          AND code_statut_demande = ANY($4::text[])`,
      [req.auth.numero_compte, numeroParcelle, typeDemande, STATUTS_ACTIFS]
    );
    if (existing.rowCount > 0) {
      throw new DemandeHttpError(
        "Vous avez deja une demande active pour cette parcelle et ce type.",
        409
      );
    }

    const admin = await assignerAdmin(client);
    const lines = normalizeDisponibilites(req.body?.disponibilites);
    const heures = Number(process.env.DEMANDE_EXPIRATION_HEURES || 72);
    const expiration = new Date(
      Date.now() + (Number.isFinite(heures) && heures > 0 ? heures : 72) * 3_600_000
    );

    const demandeResult = await client.query(
      `INSERT INTO demande (
         type_demande, numero_parcelle, numero_acheteur, numero_vendeur,
         numero_admin, message_demande, expire_at_demande
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        typeDemande,
        numeroParcelle,
        req.auth.numero_compte,
        parcelle.numero_compte,
        admin?.numero_compte || null,
        message,
        expiration,
      ]
    );
    const demande = demandeResult.rows[0];

    await insertDisponibilites(client, demande.numero_demande, req.auth.numero_compte, lines);
    await notifierNouvelleDemande(client, {
      demande,
      vendeurId: parcelle.numero_compte,
    });

    await client.query(
      `UPDATE parcelle SET code_statut = 'reserve' WHERE numero_parcelle = $1`,
      [numeroParcelle]
    );

    const data = await getDemandeDetail(client, demande.numero_demande);

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Demande envoyee. En attente de l'approbation du vendeur.",
      data,
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendDemandeError(res, error);
  } finally {
    client.release();
  }
};

export const getAll = async (req, res) => {
  try {
    const statut = req.query.statut ? String(req.query.statut).trim() : null;
    const statuts = parseStatuts(req.query.statuts);
    const q = parseSearch(req.query.q);
    const region = optionalText(req.query.region, { max: 10, label: "La region" });
    const commune = optionalText(req.query.commune, { max: 20, label: "La commune" });
    const role = req.query.role ? String(req.query.role).trim() : null;
    if (role && !ROLES_DEMANDES.has(role)) {
      throw new DemandeHttpError("Le filtre role doit valoir 'acheteur' ou 'vendeur'.");
    }

    const data = await listDemandes(pool, req.auth, {
      statut,
      role,
      statuts,
      q,
      region,
      commune,
    });
    return res.status(200).json({ message: "demandes fetched successfully", data });
  } catch (error) {
    return sendDemandeError(res, error);
  }
};

export const getOne = async (req, res) => {
  try {
    const numeroDemande = parseId(req.params.id);
    const row = await getDemandeRow(pool, numeroDemande);
    if (!row) {
      throw new DemandeHttpError("Demande introuvable.", 404);
    }
    assertParticipant(row, req.auth);

    return res.status(200).json({
      message: "demande fetched successfully",
      data: await getDemandeDetail(pool, numeroDemande),
    });
  } catch (error) {
    return sendDemandeError(res, error);
  }
};

export const choisir = async (req, res) => {
  const client = await pool.connect();

  try {
    const numeroDemande = parseId(req.params.id);
    const numeroDisponibilite = Number(req.body?.numero_disponibilite);
    if (!Number.isInteger(numeroDisponibilite) || numeroDisponibilite <= 0) {
      throw new DemandeHttpError("Le creneau choisi est invalide.");
    }

    await client.query("BEGIN");
    const row = await getDemandeRow(client, numeroDemande, { forUpdate: true });
    if (!row) throw new DemandeHttpError("Demande introuvable.", 404);
    if (row.numero_vendeur !== req.auth.numero_compte) {
      throw new DemandeHttpError("Seul le vendeur peut choisir un creneau.", 403);
    }
    assertActive(row);

    const existingRdv = await client.query(
      "SELECT 1 FROM rendez_vous WHERE numero_demande = $1",
      [numeroDemande]
    );
    if (existingRdv.rowCount > 0) {
      throw new DemandeHttpError("Un rendez-vous existe deja pour cette demande.", 409);
    }

    const dispoResult = await client.query(
      `SELECT *
         FROM disponibilite
        WHERE numero_disponibilite = $1 AND numero_demande = $2`,
      [numeroDisponibilite, numeroDemande]
    );
    const dispo = dispoResult.rows[0];
    if (!dispo) {
      throw new DemandeHttpError("Ce creneau n'appartient pas a la demande.", 404);
    }

    const debutInput = optionalInstant(req.body?.debut, "L'heure de debut");
    const finInput = optionalInstant(req.body?.fin, "L'heure de fin");
    if ((debutInput && !finInput) || (!debutInput && finInput)) {
      throw new DemandeHttpError("Les heures de debut et de fin vont ensemble.");
    }

    const debut = debutInput || new Date(dispo.debut_disponibilite);
    const fin = finInput || new Date(dispo.fin_disponibilite);
    if (fin <= debut) {
      throw new DemandeHttpError("L'heure de fin doit suivre l'heure de debut.");
    }
    if (
      debut < new Date(dispo.debut_disponibilite) ||
      fin > new Date(dispo.fin_disponibilite)
    ) {
      throw new DemandeHttpError("Le creneau choisi doit rester dans la disponibilite proposee.");
    }
    if (fin.getTime() <= Date.now()) {
      throw new DemandeHttpError("Le creneau choisi est deja passe.");
    }

    const journeeEntiere = dispo.journee_entiere && !debutInput;
    const rdvResult = await client.query(
      `INSERT INTO rendez_vous (
         numero_demande, debut_rdv, fin_rdv, journee_entiere, statut_rdv
       ) VALUES ($1, $2, $3, $4, 'planifie')
       RETURNING *`,
      [numeroDemande, debut, fin, journeeEntiere]
    );
    const rdv = rdvResult.rows[0];

    await client.query(
      `UPDATE demande
          SET code_statut_demande = 'creneau_confirme'
        WHERE numero_demande = $1`,
      [numeroDemande]
    );

    await notifierParties(client, {
      numeroDemande,
      numeroAcheteur: row.numero_acheteur,
      numeroVendeur: row.numero_vendeur,
      type: NOTIFICATION_TYPES.CRENEAU_CONFIRME,
      message: messageApresAction(rdv),
    });

    await client.query("COMMIT");
    return res.status(200).json({
      message: "Creneau confirme.",
      data: await detailResponse(numeroDemande),
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendDemandeError(res, error);
  } finally {
    client.release();
  }
};

export const contreProposition = async (req, res) => {
  const client = await pool.connect();

  try {
    const numeroDemande = parseId(req.params.id);

    await client.query("BEGIN");
    const row = await getDemandeRow(client, numeroDemande, { forUpdate: true });
    if (!row) throw new DemandeHttpError("Demande introuvable.", 404);
    if (row.numero_vendeur !== req.auth.numero_compte) {
      throw new DemandeHttpError("Seul le vendeur peut proposer un autre creneau.", 403);
    }
    assertActive(row);

    const existingRdv = await client.query(
      "SELECT 1 FROM rendez_vous WHERE numero_demande = $1",
      [numeroDemande]
    );
    if (existingRdv.rowCount > 0) {
      throw new DemandeHttpError("Un rendez-vous existe deja pour cette demande.", 409);
    }

    const existingCount = await countDisponibilites(
      client,
      numeroDemande,
      req.auth.numero_compte
    );
    const lines = normalizeDisponibilites(req.body?.disponibilites, {
      existingCount,
    });
    await insertDisponibilites(client, numeroDemande, req.auth.numero_compte, lines);

    const minimum = Number(process.env.MIN_RECOUVREMENT_MINUTES || 30);
    const intersection = await client.query(
      `SELECT lower(recouvrement) AS debut_rdv,
              upper(recouvrement) AS fin_rdv,
              journee_entiere
         FROM (
           SELECT tstzrange(a.debut_disponibilite, a.fin_disponibilite, '[)')
                  * tstzrange(b.debut_disponibilite, b.fin_disponibilite, '[)') AS recouvrement,
                  (a.journee_entiere AND b.journee_entiere) AS journee_entiere
             FROM disponibilite a
             JOIN disponibilite b
               ON b.numero_demande = a.numero_demande
            WHERE a.numero_demande = $1
              AND a.numero_compte = $2
              AND b.numero_demande = $1
              AND b.numero_compte = $3
              AND tstzrange(a.debut_disponibilite, a.fin_disponibilite, '[)')
                  && tstzrange(b.debut_disponibilite, b.fin_disponibilite, '[)')
         ) AS creneaux
        WHERE recouvrement IS NOT NULL
          AND upper(recouvrement) - lower(recouvrement)
              >= make_interval(mins => $4)
        ORDER BY lower(recouvrement) ASC, upper(recouvrement) DESC
        LIMIT 1`,
      [
        numeroDemande,
        row.numero_acheteur,
        row.numero_vendeur,
        Number.isFinite(minimum) && minimum > 0 ? minimum : 30,
      ]
    );

    const recouvrement = intersection.rows[0] || null;
    let statut = "a_planifier_admin";
    let rdv = null;

    if (recouvrement) {
      const rdvResult = await client.query(
        `INSERT INTO rendez_vous (
           numero_demande, debut_rdv, fin_rdv, journee_entiere, statut_rdv
         ) VALUES ($1, $2, $3, $4, 'planifie')
         RETURNING *`,
        [
          numeroDemande,
          recouvrement.debut_rdv,
          recouvrement.fin_rdv,
          recouvrement.journee_entiere,
        ]
      );
      rdv = rdvResult.rows[0];
      statut = "creneau_confirme";
    }

    await client.query(
      `UPDATE demande
          SET code_statut_demande = $2
        WHERE numero_demande = $1`,
      [numeroDemande, statut]
    );

    await notifierParties(client, {
      numeroDemande,
      numeroAcheteur: row.numero_acheteur,
      numeroVendeur: row.numero_vendeur,
      type: recouvrement
        ? NOTIFICATION_TYPES.CRENEAU_CONFIRME
        : NOTIFICATION_TYPES.RDV_A_PLANIFIER,
      message: messageApresAction(rdv),
    });

    await client.query("COMMIT");
    return res.status(200).json({
      message: recouvrement
        ? "Un creneau commun a ete trouve."
        : "Aucun creneau commun, un administrateur va planifier le rendez-vous.",
      data: await detailResponse(numeroDemande),
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendDemandeError(res, error);
  } finally {
    client.release();
  }
};

export const refuser = async (req, res) => {
  const client = await pool.connect();

  try {
    const numeroDemande = parseId(req.params.id);
    const motif = optionalText(req.body?.motif ?? req.body?.message_demande, {
      label: "Le motif du refus",
      max: 2000,
      required: true,
    });

    await client.query("BEGIN");
    const row = await getDemandeRow(client, numeroDemande, { forUpdate: true });
    if (!row) throw new DemandeHttpError("Demande introuvable.", 404);
    if (row.numero_vendeur !== req.auth.numero_compte) {
      throw new DemandeHttpError("Seul le vendeur peut refuser cette demande.", 403);
    }
    assertActive(row);

    await client.query(
      `UPDATE demande
          SET code_statut_demande = 'refusee', message_demande = $2
        WHERE numero_demande = $1`,
      [numeroDemande, motif]
    );
    await client.query(
      `UPDATE rendez_vous SET statut_rdv = 'annule' WHERE numero_demande = $1`,
      [numeroDemande]
    );
    await notifierRefus(client, {
      ...row,
      code_statut_demande: "refusee",
    });

    await client.query("COMMIT");
    return res.status(200).json({
      message: "Demande refusee.",
      data: await detailResponse(numeroDemande),
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendDemandeError(res, error);
  } finally {
    client.release();
  }
};

export const annuler = async (req, res) => {
  const client = await pool.connect();

  try {
    const numeroDemande = parseId(req.params.id);

    await client.query("BEGIN");
    const row = await getDemandeRow(client, numeroDemande, { forUpdate: true });
    if (!row) throw new DemandeHttpError("Demande introuvable.", 404);
    const isAdmin = req.auth.role_compte === "ADMIN";
    if (!isAdmin && row.numero_acheteur !== req.auth.numero_compte) {
      throw new DemandeHttpError(
        "Seul l'acheteur ou un administrateur peut annuler cette demande.",
        403
      );
    }
    assertActive(row);

    await client.query(
      `UPDATE demande
          SET code_statut_demande = 'annulee'
        WHERE numero_demande = $1`,
      [numeroDemande]
    );
    await client.query(
      `UPDATE rendez_vous SET statut_rdv = 'annule' WHERE numero_demande = $1`,
      [numeroDemande]
    );
    await notifierAnnulation(client, row);

    await client.query("COMMIT");
    return res.status(200).json({
      message: "Demande annulee.",
      data: await detailResponse(numeroDemande),
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendDemandeError(res, error);
  } finally {
    client.release();
  }
};

export const planifier = async (req, res) => {
  const client = await pool.connect();

  try {
    requireAdmin(req.auth);
    const numeroDemande = parseId(req.params.id);
    const debutInput = optionalInstant(req.body?.debut, "L'heure de debut");
    const finInput = optionalInstant(req.body?.fin, "L'heure de fin");
    if (!debutInput || !finInput) {
      throw new DemandeHttpError("Les heures de debut et de fin sont requises.");
    }
    if (finInput <= debutInput) {
      throw new DemandeHttpError("L'heure de fin doit suivre l'heure de debut.");
    }
    if (finInput.getTime() <= Date.now()) {
      throw new DemandeHttpError("Le rendez-vous ne peut pas etre planifie dans le passe.");
    }
    const point = optionalText(req.body?.point_rdv, {
      label: "Le point de rendez-vous",
      max: 500,
    });

    await client.query("BEGIN");
    const row = await getDemandeRow(client, numeroDemande, { forUpdate: true });
    if (!row) throw new DemandeHttpError("Demande introuvable.", 404);
    assertActive(row);

    const rdvResult = await client.query(
      `INSERT INTO rendez_vous (
         numero_demande, debut_rdv, fin_rdv, journee_entiere, point_rdv, statut_rdv
       ) VALUES ($1, $2, $3, false, $4, 'planifie')
       ON CONFLICT (numero_demande) DO UPDATE
         SET debut_rdv = EXCLUDED.debut_rdv,
             fin_rdv = EXCLUDED.fin_rdv,
             journee_entiere = false,
             point_rdv = EXCLUDED.point_rdv,
             statut_rdv = 'planifie'
       RETURNING *`,
      [numeroDemande, debutInput, finInput, point]
    );
    const rdv = rdvResult.rows[0];

    await client.query(
      `UPDATE demande
          SET code_statut_demande = 'creneau_confirme'
        WHERE numero_demande = $1`,
      [numeroDemande]
    );
    await notifierParties(client, {
      numeroDemande,
      numeroAcheteur: row.numero_acheteur,
      numeroVendeur: row.numero_vendeur,
      type: NOTIFICATION_TYPES.RDV_MODIFIE,
      message: messageApresAction(rdv),
    });

    await client.query("COMMIT");
    return res.status(200).json({
      message: "Rendez-vous planifie.",
      data: await detailResponse(numeroDemande),
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendDemandeError(res, error);
  } finally {
    client.release();
  }
};

export const confirmerVente = async (req, res) => {
  const client = await pool.connect();

  try {
    requireAdmin(req.auth);
    const numeroDemande = parseId(req.params.id);
    const prixFourni = parseOptionalPrice(req.body?.prix_convenu);

    await client.query("BEGIN");
    const initial = await getDemandeRow(client, numeroDemande);
    if (!initial) throw new DemandeHttpError("Demande introuvable.", 404);
    if (initial.type_demande !== "achat") {
      throw new DemandeHttpError("Seule une demande d'achat peut etre confirmee.", 400);
    }
    assertActive(initial);

    const parcelleResult = await client.query(
      `SELECT numero_parcelle, numero_compte, prix_parcelle, code_statut
         FROM parcelle
        WHERE numero_parcelle = $1
        FOR UPDATE`,
      [initial.numero_parcelle]
    );
    const parcelle = parcelleResult.rows[0];
    if (!parcelle) throw new DemandeHttpError("Parcelle introuvable.", 404);
    if (parcelle.code_statut !== "disponible") {
      throw new DemandeHttpError("Cette parcelle n'est plus disponible.", 409);
    }

    const row = await getDemandeRow(client, numeroDemande, { forUpdate: true });
    if (!row) throw new DemandeHttpError("Demande introuvable.", 404);
    assertActive(row);
    if (row.numero_parcelle !== parcelle.numero_parcelle) {
      throw new DemandeHttpError("La demande ne correspond plus a la parcelle.", 409);
    }

    const transactionResult = await client.query(
      `INSERT INTO transaction (
         numero_parcelle, numero_vendeur, numero_acheteur, numero_demande, prix_convenu
       ) VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        parcelle.numero_parcelle,
        parcelle.numero_compte,
        row.numero_acheteur,
        numeroDemande,
        prixFourni ?? parcelle.prix_parcelle,
      ]
    );

    await client.query(
      `UPDATE parcelle
          SET code_statut = 'vendu', numero_compte = $2
        WHERE numero_parcelle = $1`,
      [parcelle.numero_parcelle, row.numero_acheteur]
    );
    await client.query(
      `UPDATE vente
          SET code_statut_vente = 'conclue', updated_at_vente = now()
        WHERE numero_parcelle = $1
          AND code_statut_vente <> 'conclue'`,
      [parcelle.numero_parcelle]
    );
    await client.query(
      `UPDATE demande
          SET code_statut_demande = 'realisee'
        WHERE numero_demande = $1`,
      [numeroDemande]
    );

    const autres = await client.query(
      `UPDATE demande
          SET code_statut_demande = 'annulee'
        WHERE numero_parcelle = $1
          AND numero_demande <> $2
          AND code_statut_demande = ANY($3::text[])
        RETURNING numero_demande, numero_acheteur`,
      [parcelle.numero_parcelle, numeroDemande, STATUTS_ACTIFS]
    );

    if (autres.rowCount > 0) {
      const ids = autres.rows.map((item) => item.numero_demande);
      await client.query(
        `UPDATE rendez_vous SET statut_rdv = 'annule' WHERE numero_demande = ANY($1::int[])`,
        [ids]
      );
      for (const autre of autres.rows) {
        await creerNotification(client, {
          numeroCompte: autre.numero_acheteur,
          numeroDemande: autre.numero_demande,
          type: NOTIFICATION_TYPES.DEMANDE_CLOTUREE,
          message: `La parcelle ${parcelle.numero_parcelle} a ete vendue. Votre demande a ete annulee.`,
        });
      }
    }

    await notifierParties(client, {
      numeroDemande,
      numeroAcheteur: row.numero_acheteur,
      numeroVendeur: row.numero_vendeur,
      type: NOTIFICATION_TYPES.VENTE_CONFIRMEE,
      message: `La vente de la parcelle ${parcelle.numero_parcelle} est confirmee.`,
    });

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Vente confirmee.",
      data: {
        demande: await detailResponse(numeroDemande),
        transaction: transactionResult.rows[0],
      },
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendDemandeError(res, error);
  } finally {
    client.release();
  }
};
