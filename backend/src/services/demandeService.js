import {
  NOTIFICATION_TYPES,
  creerNotification,
  notifierParties,
} from "./demandeNotifications.js";
import { formatRdv } from "./demandeTime.js";

export const STATUTS_ACTIFS = [
  "en_attente_vendeur",
  "contre_proposition",
  "creneau_confirme",
  "a_planifier_admin",
];

export const STATUTS_DEMANDE = [
  "en_attente_vendeur",
  "contre_proposition",
  "creneau_confirme",
  "a_planifier_admin",
  "realisee",
  "refusee",
  "annulee",
  "expiree",
];

export const STATUTS_DEMANDE_SET = new Set(STATUTS_DEMANDE);

export const VENTE_STATUT_PUBLIEE = "approuvee";
export const CONTACT_REPLI_DEFAUT = "TanyMG";

export class DemandeError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "DemandeError";
    this.status = status;
  }
}

const DEMANDE_SELECT = `
  SELECT d.numero_demande,
         d.code_demande,
         d.type_demande,
         d.numero_parcelle,
         d.numero_acheteur,
         d.numero_vendeur,
         d.numero_admin,
         d.code_statut_demande,
         d.message_demande,
         d.expire_at_demande,
         d.created_at_demande,
         d.updated_at_demande,
         sd.libelle_statut_demande,
         sd.couleur_statut_demande,
         p.prix_parcelle,
         p.superficie_calculee_parcelle,
         p.superficie_declaree_parcelle,
         p.code_statut AS parcelle_code_statut,
         ps.libelle_statut AS parcelle_libelle_statut,
         ps.couleur_statut AS parcelle_couleur_statut,
         a.nom_compte AS acheteur_nom_compte,
         v.nom_compte AS vendeur_nom_compte,
         ad.nom_compte AS admin_nom_compte,
         ad.telephone_compte AS admin_telephone_compte
    FROM demande d
    JOIN statut_demande sd ON sd.code_statut_demande = d.code_statut_demande
    JOIN parcelle p ON p.numero_parcelle = d.numero_parcelle
    LEFT JOIN statut ps ON ps.code_statut = p.code_statut
    JOIN compte a ON a.numero_compte = d.numero_acheteur
    JOIN compte v ON v.numero_compte = d.numero_vendeur
    LEFT JOIN compte ad ON ad.numero_compte = d.numero_admin
`;

export function fallbackContact() {
  return {
    numero_compte: null,
    nom_compte: process.env.CONTACT_PLATEFORME_NOM || CONTACT_REPLI_DEFAUT,
    telephone_compte: process.env.CONTACT_PLATEFORME_TEL || null,
  };
}

export function contactFor(row) {
  if (!row?.numero_admin) return fallbackContact();

  return {
    numero_compte: row.numero_admin,
    nom_compte: row.admin_nom_compte,
    telephone_compte: row.admin_telephone_compte,
  };
}

function serializeDisponibilite(row, demande) {
  return {
    numero_disponibilite: row.numero_disponibilite,
    numero_compte: row.numero_compte,
    nom_compte: row.nom_compte,
    auteur:
      row.numero_compte === demande.numero_acheteur
        ? "acheteur"
        : row.numero_compte === demande.numero_vendeur
          ? "vendeur"
          : "autre",
    debut_disponibilite: row.debut_disponibilite,
    fin_disponibilite: row.fin_disponibilite,
    journee_entiere: row.journee_entiere,
  };
}

function serializeRendezVous(row) {
  if (!row) return null;

  return {
    numero_rdv: row.numero_rdv,
    numero_demande: row.numero_demande,
    debut_rdv: row.debut_rdv,
    fin_rdv: row.fin_rdv,
    journee_entiere: row.journee_entiere,
    point_rdv: row.point_rdv,
    statut_rdv: row.statut_rdv,
    created_at_rdv: row.created_at_rdv,
    updated_at_rdv: row.updated_at_rdv,
  };
}

export function serializeDemande(row, disponibilites = [], rendezVous = null) {
  return {
    numero_demande: row.numero_demande,
    code_demande: row.code_demande,
    type_demande: row.type_demande,
    statut: {
      code: row.code_statut_demande,
      libelle: row.libelle_statut_demande,
      couleur: row.couleur_statut_demande,
    },
    parcelle: {
      numero_parcelle: row.numero_parcelle,
      prix_parcelle: row.prix_parcelle,
      superficie_calculee_parcelle: row.superficie_calculee_parcelle,
      superficie_declaree_parcelle: row.superficie_declaree_parcelle,
      code_statut: row.parcelle_code_statut,
      libelle_statut: row.parcelle_libelle_statut,
      couleur_statut: row.parcelle_couleur_statut,
    },
    acheteur: {
      numero_compte: row.numero_acheteur,
      nom_compte: row.acheteur_nom_compte,
    },
    vendeur: {
      numero_compte: row.numero_vendeur,
      nom_compte: row.vendeur_nom_compte,
    },
    admin: row.numero_admin
      ? { numero_compte: row.numero_admin, nom_compte: row.admin_nom_compte }
      : null,
    contact_admin: contactFor(row),
    message_demande: row.message_demande,
    expire_at_demande: row.expire_at_demande,
    created_at_demande: row.created_at_demande,
    updated_at_demande: row.updated_at_demande,
    disponibilites: disponibilites.map((item) => serializeDisponibilite(item, row)),
    rendez_vous: serializeRendezVous(rendezVous),
  };
}

export async function getCompte(client, numeroCompte) {
  const result = await client.query(
    `SELECT numero_compte, nom_compte, telephone_compte, code_role, verifie
       FROM compte
      WHERE numero_compte = $1`,
    [numeroCompte]
  );
  return result.rows[0] || null;
}

export async function getDemandeRow(client, numeroDemande, { forUpdate = false } = {}) {
  const result = await client.query(
    `${DEMANDE_SELECT} WHERE d.numero_demande = $1${forUpdate ? " FOR UPDATE OF d" : ""}`,
    [numeroDemande]
  );
  return result.rows[0] || null;
}

export async function getDisponibilites(client, ids) {
  if (ids.length === 0) return new Map();

  const result = await client.query(
    `SELECT dd.numero_disponibilite,
            dd.numero_demande,
            dd.numero_compte,
            dd.debut_disponibilite,
            dd.fin_disponibilite,
            dd.journee_entiere,
            c.nom_compte
       FROM disponibilite dd
       JOIN compte c ON c.numero_compte = dd.numero_compte
      WHERE dd.numero_demande = ANY($1::int[])
      ORDER BY dd.debut_disponibilite, dd.numero_disponibilite`,
    [ids]
  );

  const grouped = new Map();
  for (const row of result.rows) {
    if (!grouped.has(row.numero_demande)) grouped.set(row.numero_demande, []);
    grouped.get(row.numero_demande).push(row);
  }
  return grouped;
}

export async function getRendezVous(client, ids) {
  if (ids.length === 0) return new Map();

  const result = await client.query(
    `SELECT numero_rdv,
            numero_demande,
            debut_rdv,
            fin_rdv,
            journee_entiere,
            point_rdv,
            statut_rdv,
            created_at_rdv,
            updated_at_rdv
       FROM rendez_vous
      WHERE numero_demande = ANY($1::int[])`,
    [ids]
  );

  return new Map(result.rows.map((row) => [row.numero_demande, row]));
}

export async function getDemandeDetail(client, numeroDemande) {
  const row = await getDemandeRow(client, numeroDemande);
  if (!row) return null;

  const disponibilites = await getDisponibilites(client, [numeroDemande]);
  const rendezVous = await getRendezVous(client, [numeroDemande]);
  return serializeDemande(row, disponibilites.get(numeroDemande) || [], rendezVous.get(numeroDemande));
}

function escapeLike(value) {
  return value.replace(/[!%_]/g, (char) => `!${char}`);
}

export function canAccessDemande(row, viewer) {
  if (!row || !viewer) return false;
  if (viewer.role_compte === "ADMIN") return true;
  return (
    row.numero_acheteur === viewer.numero_compte ||
    row.numero_vendeur === viewer.numero_compte
  );
}

export async function listDemandes(
  client,
  viewer,
  { statut = null, role = null, statuts = null, q = null, region = null, commune = null } = {}
) {
  if (statut && !STATUTS_DEMANDE_SET.has(statut)) {
    throw new DemandeError("Statut de demande inconnu.");
  }

  if (statuts) {
    for (const statutDemande of statuts) {
      if (!STATUTS_DEMANDE_SET.has(statutDemande)) {
        throw new DemandeError("Statut de demande inconnu.");
      }
    }
  }

  if (q && q.length > 100) {
    throw new DemandeError("La recherche ne doit pas depasser 100 caracteres.");
  }

  const values = [];
  const conditions = [];

  if (viewer.role_compte !== "ADMIN") {
    if (role === "acheteur") {
      values.push(viewer.numero_compte);
      conditions.push(`d.numero_acheteur = $${values.length}`);
    } else if (role === "vendeur") {
      values.push(viewer.numero_compte);
      conditions.push(`d.numero_vendeur = $${values.length}`);
    } else {
      values.push(viewer.numero_compte);
      conditions.push(
        `(d.numero_acheteur = $${values.length} OR d.numero_vendeur = $${values.length})`
      );
    }
  }

  if (statuts) {
    values.push(statuts);
    conditions.push(`d.code_statut_demande = ANY($${values.length}::text[])`);
  } else if (statut) {
    values.push(statut);
    conditions.push(`d.code_statut_demande = $${values.length}`);
  }

  if (q) {
    values.push(`%${escapeLike(q)}%`);
    conditions.push(`(
      d.numero_parcelle ILIKE $${values.length} ESCAPE '!'
      OR d.code_demande ILIKE $${values.length} ESCAPE '!'
      OR CAST(d.numero_demande AS text) ILIKE $${values.length} ESCAPE '!'
      OR f_unaccent(lower(v.nom_compte)) LIKE f_unaccent(lower($${values.length})) ESCAPE '!'
    )`);
  }

  if (region) {
    values.push(region);
    conditions.push(`EXISTS (
      SELECT 1 FROM region rg
      WHERE rg.code_region = $${values.length}
        AND ST_Intersects(p.geom_parcelle, rg.geom_region)
    )`);
  }

  if (commune) {
    values.push(commune);
    conditions.push(`EXISTS (
      SELECT 1 FROM commune cm
      WHERE cm.code_commune = $${values.length}
        AND ST_Intersects(p.geom_parcelle, cm.geom_commune)
    )`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await client.query(
    `${DEMANDE_SELECT} ${where} ORDER BY d.updated_at_demande DESC, d.numero_demande DESC`,
    values
  );

  const ids = result.rows.map((row) => row.numero_demande);
  const [disponibilites, rendezVous] = await Promise.all([
    getDisponibilites(client, ids),
    getRendezVous(client, ids),
  ]);

  return result.rows.map((row) =>
    serializeDemande(
      row,
      disponibilites.get(row.numero_demande) || [],
      rendezVous.get(row.numero_demande)
    )
  );
}

export async function assignerAdmin(client) {
  const result = await client.query(
    `SELECT c.numero_compte,
            c.nom_compte,
            c.telephone_compte,
            COUNT(d.numero_demande)::int AS demandes_actives
       FROM compte c
       LEFT JOIN demande d
         ON d.numero_admin = c.numero_compte
        AND d.code_statut_demande = ANY($1::text[])
      WHERE c.code_role = 'ADMIN'
      GROUP BY c.numero_compte, c.nom_compte, c.telephone_compte, c.created_at_compte
      ORDER BY demandes_actives ASC, c.created_at_compte ASC, c.numero_compte ASC
      LIMIT 1`,
    [STATUTS_ACTIFS]
  );
  return result.rows[0] || null;
}

export function messageApresAction(rdv) {
  const suffix = rdv
    ? ` Rendez-vous ${formatRdv(rdv.debut_rdv, rdv.fin_rdv, rdv.journee_entiere)}.`
    : "";
  return `On vous contactera ulterieurement.${suffix}`;
}

export async function notifierNouvelleDemande(client, { demande, vendeurId }) {
  const action = demande.type_demande === "visite" ? "visiter" : "acheter";
  await creerNotification(client, {
    numeroCompte: vendeurId,
    numeroDemande: demande.numero_demande,
    type: NOTIFICATION_TYPES.NOUVELLE_DEMANDE,
    message: `Une personne souhaite ${action} votre terrain ${demande.numero_parcelle}. Ouvrez la plateforme pour repondre.`,
  });
}

export async function notifierRefus(client, demande) {
  await notifierParties(client, {
    numeroDemande: demande.numero_demande,
    numeroAcheteur: demande.numero_acheteur,
    numeroVendeur: demande.numero_vendeur,
    type: NOTIFICATION_TYPES.DEMANDE_REFUSEE,
    message: "On vous contactera ulterieurement.",
  });
}

export async function notifierAnnulation(client, demande) {
  await notifierParties(client, {
    numeroDemande: demande.numero_demande,
    numeroAcheteur: demande.numero_acheteur,
    numeroVendeur: demande.numero_vendeur,
    type: NOTIFICATION_TYPES.DEMANDE_ANNULEE,
    message: "On vous contactera ulterieurement.",
  });
}

export { NOTIFICATION_TYPES };
