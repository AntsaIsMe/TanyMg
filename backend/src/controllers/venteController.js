/**
 * Controller du depot de vente : creation du dossier, consultation et
 * telechargement des documents.
 *
 * Le vendeur ne fournit plus de geometrie : le dossier est cree sans parcelle.
 * L'admin examine le dossier, affecte un geometre, puis la parcelle est
 * renseignee et rattachee au dossier.
 */
import fs from "node:fs/promises";
import pool from "../config/db.js";
import {
  TerrainImportError,
  extractFeatures,
  readPropertyNumber,
} from "../services/geojsonImport.js";
import {
  removeVenteDirectory,
  removeVenteDocument,
  resolveUploadPath,
  saveVenteDocument,
} from "../services/venteStorage.js";
import { isRemoteFile } from "../config/uploads.js";
import {
  notifierAdminsLeveRecu,
  notifierAdminsNouvelleVente,
  notifierGeometreAffecte,
  notifierVendeurDecision,
} from "../services/venteNotifications.js";
import {
  APPROVABLE_STATUSES,
  ASSIGNABLE_STATUSES,
  HISTORIQUE_ACTIONS,
  LEVE_STATUSES,
  REFUSABLE_STATUSES,
  VENTE_STATUTS,
  VENTE_STATUSES,
  enregistrerHistorique,
} from "../services/venteWorkflow.js";
import {
  genererNumeroParcelle,
  statutJuridiqueDepuisFoncier,
} from "../services/venteLeve.js";

const QUALITES_VENDEUR = new Set([
  "proprietaire",
  "heritier",
  "mandataire",
  "societe",
]);
const STATUTS_FONCIERS = new Set([
  "titre_immacule",
  "cadastre",
  "non_titre_certificat",
  "autre",
]);
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DOCUMENT_FIELDS = {
  document_notoriete: "notoriete",
  document_certificatSituationJuridique: "certificat_situation_juridique",
  document_planTopographique: "plan_topographique",
  document_photoTerrain: "photo_terrain",
  document_copieCertificatFoncier: "copie_certificat_foncier",
};

const DOCUMENT_LABELS = {
  notoriete: "acte de notoriete",
  certificat_situation_juridique: "certificat de situation juridique",
  plan_topographique: "plan topographique",
  photo_terrain: "photo du terrain",
  copie_certificat_foncier: "copie du certificat foncier",
};

const REQUIRED_DOCUMENTS = [
  "certificat_situation_juridique",
];

const DOCUMENT_TYPES = new Set([
  ...Object.values(DOCUMENT_FIELDS),
  "cin_recto",
  "cin_verso",
]);

class VenteError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "VenteError";
    this.status = status;
  }
}

function sendVenteError(res, error) {
  if (error instanceof VenteError || error instanceof TerrainImportError) {
    return res.status(error.status || 400).json({ error: error.message });
  }

  if (error?.code === "23505") {
    return res.status(409).json({
      error: "Un conflit d'unicite empeche l'enregistrement du dossier.",
    });
  }

  if (error?.code === "23503") {
    return res.status(400).json({
      error: "La region, la commune ou le fokontany est inconnu.",
    });
  }

  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

function fileFor(req, field) {
  return req.files?.[field]?.[0] || null;
}

function roleCourant(req) {
  return req.auth?.role_compte || null;
}

function numeroCompteCourant(req) {
  return req.auth?.numero_compte || null;
}

/**
 * Vue volontairement limitee pour le geometre : identite du vendeur et
 * localisation uniquement.
 */
function toGeometreVente(detail) {
  return {
    numero_vente: detail.numero_vente,
    statut: detail.statut,
    vendeur: {
      nom_compte: detail.vendeur.nom_compte,
      telephone_compte: detail.vendeur.telephone_compte,
    },
    localisation: detail.localisation,
  };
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
    if (!VENTE_STATUSES.has(statut)) {
      throw new VenteError("Statut de vente inconnu.");
    }
  }
  return list;
}

function parseSearch(value) {
  if (value === undefined || value === null) return null;

  const text = String(value).trim();
  if (!text) return null;
  if (text.length > 100) {
    throw new VenteError("La recherche ne doit pas depasser 100 caracteres.");
  }
  return text;
}

function escapeLike(value) {
  return value.replace(/[!%_]/g, (char) => `!${char}`);
}

function parseOptionalNumber(value, label, { min = 0 } = {}) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }

  const number = Number(String(value).replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(number)) {
    throw new VenteError(`${label} doit etre un nombre.`);
  }
  if (number < min) {
    throw new VenteError(`${label} doit etre superieur ou egal a ${min}.`);
  }
  return number;
}

function parseBoolean(value, fallback = false, label = "Le champ booleen") {
  if (value === undefined || value === null || value === "") return fallback;

  const normalized = String(value).toLowerCase();
  if (["true", "1", "on", "oui"].includes(normalized)) return true;
  if (["false", "0", "off", "non"].includes(normalized)) return false;

  throw new VenteError(`${label} doit etre un booleen.`);
}

function optionalString(value, maxLength, label) {
  if (value === undefined || value === null) return null;

  const text = String(value).trim();
  if (!text) return null;
  if (text.length > maxLength) {
    throw new VenteError(`${label} ne doit pas depasser ${maxLength} caracteres.`);
  }
  return text;
}

function requiredCode(value, maxLength, label) {
  const code = optionalString(value, maxLength, label);
  if (!code) {
    throw new VenteError(`${label} est requis.`);
  }
  return code;
}

function requiredCin(value) {
  const cin = String(value ?? "").trim();
  if (!/^\d{12}$/.test(cin)) {
    throw new VenteError("Le numero de CIN doit contenir exactement 12 chiffres.");
  }
  return cin;
}

function enumValue(value, allowed, fallback, label) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return fallback;
  }

  const normalized = String(value).trim();
  if (!allowed.has(normalized)) {
    throw new VenteError(
      `${label} doit etre l'une des valeurs suivantes : ${[...allowed].join(", ")}.`
    );
  }
  return normalized;
}

function requiredEnum(value, allowed, label) {
  const normalized = enumValue(value, allowed, null, label);
  if (normalized === null) {
    throw new VenteError(`${label} est requis.`);
  }
  return normalized;
}

function parseVenteId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new VenteError("Identifiant de vente invalide.");
  }
  return id;
}

function collectDocumentFiles(req) {
  const files = {};

  for (const [field, type] of Object.entries(DOCUMENT_FIELDS)) {
    const file = fileFor(req, field);
    if (file) files[type] = file;
  }

  for (const type of REQUIRED_DOCUMENTS) {
    if (!files[type]) {
      throw new VenteError(`La piece "${DOCUMENT_LABELS[type]}" est requise.`);
    }
  }

  return files;
}

async function computeAreas(features) {
  if (features.length === 0) return [];

  const geometries = features.map((feature) => JSON.stringify(feature.geometry));

  const result = await pool.query(
    `SELECT ROUND(
              ST_Area(
                ST_Transform(
                  ST_Multi(
                    ST_CollectionExtract(
                      ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(value), 4326)),
                      3
                    )
                  ),
                  29702
                )
              )::numeric,
              2
            )::float8 AS superficie
     FROM jsonb_array_elements_text($1::jsonb) AS value`,
    [JSON.stringify(geometries)]
  );

  return result.rows.map((row) => row.superficie);
}

function pontoCount(geometry) {
  return (geometry.coordinates || []).reduce(
    (total, polygon) =>
      total + (polygon || []).reduce((polygonTotal, ring) => polygonTotal + ring.length, 0),
    0
  );
}

async function getVenteDetail(client, numeroVente) {
  const result = await client.query(
    `SELECT v.numero_vente,
            v.numero_parcelle,
            v.numero_compte,
            v.code_statut_vente,
            sv.libelle_statut_vente,
            sv.couleur_statut_vente,
            v.cin_vendeur,
            v.qualite_vendeur,
            v.code_region,
            r.nom_region,
            v.code_commune,
            c.nom_commune,
            v.code_fokontany,
            f.nom_fokontany,
            v.lieu_dit,
            v.prix_declare_vente,
            v.superficie_declaree_vente,
            v.litige_vente,
            v.statut_foncier_vente,
            v.duplicata_titre_vente,
            v.engagement_honneur,
            v.engagement_verification,
            v.engagement_presence,
            v.numero_geometre,
            v.date_affectation_geometre,
            v.commentaire_admin_vente,
            v.created_at_vente,
            v.updated_at_vente,
            vd.nom_compte AS vendeur_nom_compte,
            vd.telephone_compte AS vendeur_telephone_compte,
            g.nom_compte AS geometre_nom_compte,
            g.telephone_compte AS geometre_telephone_compte,
            p.prix_parcelle,
            p.superficie_calculee_parcelle,
            p.superficie_declaree_parcelle,
            ROUND(ST_Area(p.geom_parcelle::geography)::numeric, 2) AS superficie_geodesique,
            p.statut_juridique_parcelle,
            p.reference_titre_parcelle,
            p.methode_leve_parcelle,
            p.precision_cm_parcelle,
            p.date_leve_parcelle,
            p.litige_parcelle,
            p.code_statut,
            s.libelle_statut,
            s.couleur_statut,
            ST_AsGeoJSON(p.geom_parcelle) AS geom_json
     FROM vente v
     JOIN statut_vente sv ON sv.code_statut_vente = v.code_statut_vente
     JOIN compte vd ON vd.numero_compte = v.numero_compte
     LEFT JOIN compte g ON g.numero_compte = v.numero_geometre
     LEFT JOIN parcelle p ON p.numero_parcelle = v.numero_parcelle
     LEFT JOIN statut s ON s.code_statut = p.code_statut
     LEFT JOIN region r ON r.code_region = v.code_region
     LEFT JOIN commune c ON c.code_commune = v.code_commune
     LEFT JOIN fokontany f ON f.code_fokontany = v.code_fokontany
     WHERE v.numero_vente = $1`,
    [numeroVente]
  );

  if (result.rows.length === 0) return null;
  const row = result.rows[0];

  const documents = await client.query(
    `SELECT type_document,
            nom_original_document,
            mime_document,
            taille_document,
            created_at_document
     FROM document_vente
     WHERE numero_vente = $1
     ORDER BY type_document`,
    [numeroVente]
  );

  const historique = await client.query(
    `SELECT h.numero_historique,
            h.action_historique,
            h.ancien_statut,
            h.nouveau_statut,
            h.motif_historique,
            h.created_at_historique,
            h.numero_compte,
            c.nom_compte,
            c.telephone_compte
       FROM vente_historique h
       LEFT JOIN compte c ON c.numero_compte = h.numero_compte
      WHERE h.numero_vente = $1
      ORDER BY h.created_at_historique ASC, h.numero_historique ASC`,
    [numeroVente]
  );

  return {
    numero_vente: row.numero_vente,
    numero_parcelle: row.numero_parcelle,
    numero_compte: row.numero_compte,
    statut: {
      code: row.code_statut_vente,
      libelle: row.libelle_statut_vente,
      couleur: row.couleur_statut_vente,
    },
    vendeur: {
      numero_compte: row.numero_compte,
      nom_compte: row.vendeur_nom_compte,
      telephone_compte: row.vendeur_telephone_compte,
      cin: row.cin_vendeur,
      qualite: row.qualite_vendeur,
    },
    localisation: {
      region: { code: row.code_region, nom: row.nom_region },
      commune: { code: row.code_commune, nom: row.nom_commune },
      fokontany: { code: row.code_fokontany, nom: row.nom_fokontany },
      lieu_dit: row.lieu_dit,
    },
    declaration: {
      prix: row.prix_declare_vente,
      superficie_declaree: row.superficie_declaree_vente,
      litige: row.litige_vente,
      statut_foncier: row.statut_foncier_vente,
      duplicata_titre: row.duplicata_titre_vente,
    },
    engagements: {
      honneur: row.engagement_honneur,
      verification: row.engagement_verification,
      presence: row.engagement_presence,
    },
    geometre: row.numero_geometre
      ? {
          numero_compte: row.numero_geometre,
          nom_compte: row.geometre_nom_compte,
          telephone_compte: row.geometre_telephone_compte,
          date_affectation: row.date_affectation_geometre,
        }
      : null,
    commentaire_admin: row.commentaire_admin_vente,
    created_at_vente: row.created_at_vente,
    updated_at_vente: row.updated_at_vente,
    parcelle: row.numero_parcelle
      ? {
          numero_parcelle: row.numero_parcelle,
          prix_parcelle: row.prix_parcelle,
          superficie_calculee_parcelle: row.superficie_calculee_parcelle,
          superficie_declaree_parcelle: row.superficie_declaree_parcelle,
          superficie_geodesique: row.superficie_geodesique,
          statut_juridique_parcelle: row.statut_juridique_parcelle,
          reference_titre_parcelle: row.reference_titre_parcelle,
          methode_leve_parcelle: row.methode_leve_parcelle,
          precision_cm_parcelle: row.precision_cm_parcelle,
          date_leve_parcelle: row.date_leve_parcelle,
          litige_parcelle: row.litige_parcelle,
          code_statut: row.code_statut,
          libelle_statut: row.libelle_statut,
          couleur_statut: row.couleur_statut,
          geom_parcelle: row.geom_json ? JSON.parse(row.geom_json) : null,
        }
      : null,
    historique: historique.rows.map((entry) => ({
      numero_historique: entry.numero_historique,
      action: entry.action_historique,
      ancien_statut: entry.ancien_statut,
      nouveau_statut: entry.nouveau_statut,
      motif: entry.motif_historique,
      created_at: entry.created_at_historique,
      acteur: entry.numero_compte
        ? {
            numero_compte: entry.numero_compte,
            nom_compte: entry.nom_compte,
            telephone_compte: entry.telephone_compte,
          }
        : null,
    })),
    documents: documents.rows.map((document) => ({
      type_document: document.type_document,
      nom_original_document: document.nom_original_document,
      mime_document: document.mime_document,
      taille_document: document.taille_document,
      created_at_document: document.created_at_document,
      url: `/api/vente/${row.numero_vente}/documents/${document.type_document}`,
    })),
  };
}

/**
 * POST /api/vente/preview
 * Lit le document terrain en memoire et renvoie les parcelles selectionnables.
 */
export const preview = async (req, res) => {
  try {
    const terrain = fileFor(req, "document_terrain");
    if (!terrain) {
      throw new VenteError("Le document terrain est requis.");
    }

    const imported = await extractFeatures(terrain.buffer, terrain.originalname);
    const areas = await computeAreas(imported.features);

    const features = imported.features.map((feature, index) => ({
      index: feature.index,
      label: `Parcelle ${feature.index + 1}`,
      geometry: feature.geometry,
      properties: feature.properties,
      superficie_calculee: areas[index] ?? null,
      superficie_declaree: readPropertyNumber(feature.properties, [
        "superficie",
        "surface",
        "area",
      ]),
      prix_suggere: readPropertyNumber(feature.properties, ["prix", "price"]),
      nombre_points: pontoCount(feature.geometry),
    }));

    return res.status(200).json({
      message: "terrain parsed successfully",
      data: {
        source: imported.source,
        featureCount: features.length,
        features,
      },
    });
  } catch (error) {
    return sendVenteError(res, error);
  }
};

/**
 * POST /api/vente
 * Cree le dossier de vente (en_attente) sans parcelle.
 */
export const create = async (req, res) => {
  const client = await pool.connect();
  const savedFiles = [];
  let numeroVente = null;
  let committed = false;

  try {
    const documents = collectDocumentFiles(req);

    const cin = requiredCin(req.body.cin_vendeur);
    const qualite = requiredEnum(
      req.body.qualite_vendeur,
      QUALITES_VENDEUR,
      "La qualite du vendeur"
    );
    const codeRegion = requiredCode(req.body.code_region, 10, "La region");
    const codeCommune = requiredCode(req.body.code_commune, 20, "La commune");
    const codeFokontany = requiredCode(req.body.code_fokontany, 20, "Le fokontany");
    const lieuDit = optionalString(req.body.lieu_dit, 255, "Le lieu-dit");

    const prix = parseOptionalNumber(req.body.prix_parcelle, "Le prix");
    if (prix === null || prix <= 0) {
      throw new VenteError(
        "Le prix de la parcelle est requis et doit etre superieur a 0."
      );
    }

    const superficie = parseOptionalNumber(
      req.body.superficie_declaree_parcelle,
      "La superficie declaree"
    );
    const litige = parseBoolean(req.body.litige_parcelle, false, "Le litige");
    const statutFoncier = requiredEnum(
      req.body.statut_foncier,
      STATUTS_FONCIERS,
      "Le statut foncier"
    );
    const duplicata = parseBoolean(
      req.body.duplicata_titre,
      false,
      "Le duplicata de titre"
    );

    if (duplicata && !documents.copie_certificat_foncier) {
      throw new VenteError(
        "La copie du certificat foncier est requise pour un duplicata de titre."
      );
    }

    const engagements = {
      honneur: parseBoolean(
        req.body.engagement_honneur,
        false,
        "L'engagement sur l'honneur"
      ),
      verification: parseBoolean(
        req.body.engagement_verification,
        false,
        "L'engagement de verification"
      ),
      presence: parseBoolean(
        req.body.engagement_presence,
        false,
        "L'engagement de presence"
      ),
    };

    if (!Object.values(engagements).every(Boolean)) {
      throw new VenteError("Les trois engagements doivent etre acceptes.");
    }

    await client.query("BEGIN");

    const territory = await client.query(
      `SELECT 1
       FROM commune c
       JOIN fokontany f ON f.code_commune = c.code_commune
       WHERE c.code_region = $1
         AND c.code_commune = $2
         AND f.code_fokontany = $3`,
      [codeRegion, codeCommune, codeFokontany]
    );

    if (territory.rowCount === 0) {
      throw new VenteError(
        "La region, la commune et le fokontany ne correspondent pas."
      );
    }

    let numeroCompte = req.auth?.numero_compte ?? null;
    if (numeroCompte) {
      const compte = await client.query(
        `SELECT 1 FROM compte WHERE numero_compte = $1`,
        [numeroCompte]
      );
      if (compte.rowCount === 0) numeroCompte = null;
    }

    if (!numeroCompte) {
      const sellerTelephone =
        process.env.VENTE_DEFAULT_SELLER_TELEPHONE || "0344980505";
      const seller = await client.query(
        `SELECT numero_compte FROM compte WHERE telephone_compte = $1`,
        [sellerTelephone]
      );
      if (seller.rows.length === 0) {
        throw new VenteError(
          `Le compte vendeur ${sellerTelephone} est introuvable. Lancez npm run seed:demo ou definissez VENTE_DEFAULT_SELLER_TELEPHONE.`,
          500
        );
      }
      numeroCompte = seller.rows[0].numero_compte;
    }

    const venteResult = await client.query(
      `INSERT INTO vente (
         numero_compte,
         code_statut_vente,
         cin_vendeur,
         qualite_vendeur,
         code_region,
         code_commune,
         code_fokontany,
         lieu_dit,
         prix_declare_vente,
         superficie_declaree_vente,
         litige_vente,
         statut_foncier_vente,
         duplicata_titre_vente,
         engagement_honneur,
         engagement_verification,
         engagement_presence
       ) VALUES (
         $1, 'en_attente', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
       )
       RETURNING numero_vente, created_at_vente`,
      [
        numeroCompte,
        cin,
        qualite,
        codeRegion,
        codeCommune,
        codeFokontany,
        lieuDit,
        prix,
        superficie,
        litige,
        statutFoncier,
        duplicata,
        engagements.honneur,
        engagements.verification,
        engagements.presence,
      ]
    );

    numeroVente = venteResult.rows[0].numero_vente;

    const typesToSave = Object.values(DOCUMENT_FIELDS).filter(
      (type) => documents[type]
    );

    for (const type of typesToSave) {
      const file = documents[type];
      const saved = await saveVenteDocument(file, numeroVente, type);
      savedFiles.push(saved.absolutePath);

      await client.query(
        `INSERT INTO document_vente (
           numero_vente,
           type_document,
           chemin_document,
           nom_original_document,
           mime_document,
           taille_document
         ) VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          numeroVente,
          type,
          saved.relativePath,
          file.originalname.slice(0, 255),
          file.mimetype,
          file.size,
        ]
      );
    }

    await enregistrerHistorique(client, {
      numeroVente,
      numeroCompte,
      action: HISTORIQUE_ACTIONS.DEPOT,
      ancienStatut: null,
      nouveauStatut: VENTE_STATUTS.EN_ATTENTE,
    });

    await notifierAdminsNouvelleVente(client, { numeroVente });

    const detail = await getVenteDetail(client, numeroVente);
    await client.query("COMMIT");
    committed = true;

    return res.status(201).json({
      message: "vente created successfully",
      data: detail,
    });
  } catch (error) {
    if (!committed) {
      await client.query("ROLLBACK").catch(() => {});
      for (const absolutePath of savedFiles) {
        await removeVenteDocument(absolutePath);
      }
      if (numeroVente) {
        await removeVenteDirectory(numeroVente);
      }
    }
    return sendVenteError(res, error);
  } finally {
    client.release();
  }
};

/**
 * GET /api/vente
 * Liste les dossiers de vente, du plus recent au plus ancien.
 */
export const getAll = async (req, res) => {
  try {
    const statut = req.query.statut ? String(req.query.statut).trim() : null;
    const statuts = parseStatuts(req.query.statuts);
    const q = parseSearch(req.query.q);
    const region = optionalString(req.query.region, 10, "La region");
    const commune = optionalString(req.query.commune, 20, "La commune");

    if (statut && !VENTE_STATUSES.has(statut)) {
      throw new VenteError("Statut de vente inconnu.");
    }

    const role = roleCourant(req);
    const numeroCompte = numeroCompteCourant(req);

    if (!["ADMIN", "USER", "GEOM"].includes(role)) {
      throw new VenteError("Acces refuse.", 403);
    }

    const values = [];
    const conditions = [];

    if (role === "GEOM") {
      values.push(numeroCompte);
      conditions.push(`v.numero_geometre = $${values.length}`);
      conditions.push(
        `v.code_statut_vente = '${VENTE_STATUTS.GEOMETRE_AFFECTE}'`
      );
    } else if (role === "USER") {
      values.push(numeroCompte);
      conditions.push(`v.numero_compte = $${values.length}`);
      if (statuts) {
        values.push(statuts);
        conditions.push(`v.code_statut_vente = ANY($${values.length}::text[])`);
      } else if (statut) {
        values.push(statut);
        conditions.push(`v.code_statut_vente = $${values.length}`);
      }
    } else if (statuts) {
      values.push(statuts);
      conditions.push(`v.code_statut_vente = ANY($${values.length}::text[])`);
    } else if (statut) {
      values.push(statut);
      conditions.push(`v.code_statut_vente = $${values.length}`);
    }

    if (q) {
      values.push(`%${escapeLike(q)}%`);
      conditions.push(`(
        v.numero_parcelle ILIKE $${values.length} ESCAPE '!'
        OR CAST(v.numero_vente AS text) ILIKE $${values.length} ESCAPE '!'
        OR f_unaccent(lower(vd.nom_compte)) LIKE f_unaccent(lower($${values.length})) ESCAPE '!'
      )`);
    }

    if (region) {
      values.push(region);
      conditions.push(`v.code_region = $${values.length}`);
    }
    if (commune) {
      values.push(commune);
      conditions.push(`v.code_commune = $${values.length}`);
    }

    const where = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const result = await pool.query(
      `SELECT v.numero_vente,
              v.numero_parcelle,
              v.numero_compte,
              v.code_statut_vente,
              sv.libelle_statut_vente,
              sv.couleur_statut_vente,
              v.cin_vendeur,
              v.qualite_vendeur,
              v.code_region,
              r.nom_region,
              v.code_commune,
              c.nom_commune,
              v.code_fokontany,
              f.nom_fokontany,
              v.lieu_dit,
              v.prix_declare_vente,
              v.superficie_declaree_vente,
              v.litige_vente,
              v.statut_foncier_vente,
              v.duplicata_titre_vente,
              v.numero_geometre,
              v.created_at_vente,
              vd.nom_compte AS vendeur_nom_compte,
              vd.telephone_compte AS vendeur_telephone_compte,
              g.nom_compte AS geometre_nom_compte,
              p.prix_parcelle,
              p.superficie_calculee_parcelle,
              p.superficie_declaree_parcelle,
              p.code_statut,
              s.libelle_statut,
              s.couleur_statut
       FROM vente v
       JOIN statut_vente sv ON sv.code_statut_vente = v.code_statut_vente
       JOIN compte vd ON vd.numero_compte = v.numero_compte
       LEFT JOIN compte g ON g.numero_compte = v.numero_geometre
       LEFT JOIN parcelle p ON p.numero_parcelle = v.numero_parcelle
       LEFT JOIN statut s ON s.code_statut = p.code_statut
       LEFT JOIN region r ON r.code_region = v.code_region
       LEFT JOIN commune c ON c.code_commune = v.code_commune
       LEFT JOIN fokontany f ON f.code_fokontany = v.code_fokontany
       ${where}
       ORDER BY v.created_at_vente DESC, v.numero_vente DESC`,
      values
    );

    const data = result.rows.map((row) => {
      const detail = {
        numero_vente: row.numero_vente,
        numero_parcelle: row.numero_parcelle,
        numero_compte: row.numero_compte,
        statut: {
          code: row.code_statut_vente,
          libelle: row.libelle_statut_vente,
          couleur: row.couleur_statut_vente,
        },
        vendeur: {
          numero_compte: row.numero_compte,
          nom_compte: row.vendeur_nom_compte,
          telephone_compte: row.vendeur_telephone_compte,
          cin: row.cin_vendeur,
          qualite: row.qualite_vendeur,
        },
        localisation: {
          region: { code: row.code_region, nom: row.nom_region },
          commune: { code: row.code_commune, nom: row.nom_commune },
          fokontany: { code: row.code_fokontany, nom: row.nom_fokontany },
          lieu_dit: row.lieu_dit,
        },
        declaration: {
          prix: row.prix_declare_vente,
          superficie_declaree: row.superficie_declaree_vente,
          litige: row.litige_vente,
          statut_foncier: row.statut_foncier_vente,
          duplicata_titre: row.duplicata_titre_vente,
        },
        geometre: row.numero_geometre
          ? {
              numero_compte: row.numero_geometre,
              nom_compte: row.geometre_nom_compte,
            }
          : null,
        created_at_vente: row.created_at_vente,
        parcelle: row.numero_parcelle
          ? {
              numero_parcelle: row.numero_parcelle,
              prix_parcelle: row.prix_parcelle,
              superficie_calculee_parcelle: row.superficie_calculee_parcelle,
              superficie_declaree_parcelle: row.superficie_declaree_parcelle,
              code_statut: row.code_statut,
              libelle_statut: row.libelle_statut,
              couleur_statut: row.couleur_statut,
            }
          : null,
      };

      return role === "GEOM" ? toGeometreVente(detail) : detail;
    });

    return res.status(200).json({
      message: "ventes fetched successfully",
      data,
    });
  } catch (error) {
    return sendVenteError(res, error);
  }
};

/**
 * GET /api/vente/geometres
 * Liste les comptes geometres disponibles pour une affectation.
 */
export const listGeometres = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT numero_compte, nom_compte, telephone_compte, verifie
         FROM compte
        WHERE code_role = 'GEOM'
        ORDER BY verifie DESC, nom_compte ASC, created_at_compte ASC`
    );

    return res.status(200).json({
      message: "geometres fetched successfully",
      data: result.rows,
    });
  } catch (error) {
    return sendVenteError(res, error);
  }
};

/**
 * PATCH /api/vente/:id/geometre
 * Affecte un geometre au dossier et passe le dossier en `geometre_affecte`.
 */
export const assignGeometre = async (req, res) => {
  const client = await pool.connect();

  try {
    const numeroVente = parseVenteId(req.params.id);
    const numeroGeometre = String(req.body.numero_geometre ?? "").trim();

    if (!UUID_PATTERN.test(numeroGeometre)) {
      throw new VenteError("Le geometre est requis.");
    }

    await client.query("BEGIN");

    const venteResult = await client.query(
      `SELECT code_statut_vente
         FROM vente
        WHERE numero_vente = $1
        FOR UPDATE`,
      [numeroVente]
    );

    if (venteResult.rows.length === 0) {
      throw new VenteError("Dossier de vente introuvable.", 404);
    }

    const ancienStatut = venteResult.rows[0].code_statut_vente;
    if (!ASSIGNABLE_STATUSES.has(ancienStatut)) {
      throw new VenteError(
        "Ce dossier ne peut plus recevoir un geometre a ce stade.",
        409
      );
    }

    const geometreResult = await client.query(
      `SELECT numero_compte
         FROM compte
        WHERE numero_compte = $1
          AND code_role = 'GEOM'`,
      [numeroGeometre]
    );

    if (geometreResult.rowCount === 0) {
      throw new VenteError("Geometre introuvable.", 404);
    }

    await client.query(
      `UPDATE vente
          SET numero_geometre = $1,
              date_affectation_geometre = now(),
              code_statut_vente = $2,
              updated_at_vente = now()
        WHERE numero_vente = $3`,
      [numeroGeometre, VENTE_STATUTS.GEOMETRE_AFFECTE, numeroVente]
    );

    await enregistrerHistorique(client, {
      numeroVente,
      numeroCompte: numeroCompteCourant(req),
      action: HISTORIQUE_ACTIONS.AFFECTATION,
      ancienStatut,
      nouveauStatut: VENTE_STATUTS.GEOMETRE_AFFECTE,
    });

    await notifierGeometreAffecte(client, {
      numeroVente,
      numeroGeometre,
    });

    const detail = await getVenteDetail(client, numeroVente);
    await client.query("COMMIT");

    return res.status(200).json({
      message: "geometre assigned successfully",
      data: detail,
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendVenteError(res, error);
  } finally {
    client.release();
  }
};

/**
 * PATCH /api/vente/:id/statut
 * Approuve ou refuse un dossier de vente avec un commentaire optionnel (requis
 * en cas de refus). Reserve aux administrateurs.
 */
export const updateVenteStatut = async (req, res) => {
  const client = await pool.connect();

  try {
    const numeroVente = parseVenteId(req.params.id);
    const body = req.body || {};
    const statut = body.statut;
    const motif = String(body.motif ?? body.commentaire ?? "").trim();

    if (!statut || ![VENTE_STATUTS.APPROUVEE, VENTE_STATUTS.REFUSEE].includes(statut)) {
      throw new VenteError("Le statut doit etre 'approuvee' ou 'refusee'.", 400);
    }

    if (statut === VENTE_STATUTS.REFUSEE && !motif) {
      throw new VenteError("Un motif est obligatoire pour un refus.", 400);
    }

    await client.query("BEGIN");

    const venteResult = await client.query(
      `SELECT code_statut_vente, numero_compte
         FROM vente
        WHERE numero_vente = $1
        FOR UPDATE`,
      [numeroVente]
    );

    if (venteResult.rows.length === 0) {
      throw new VenteError("Dossier de vente introuvable.", 404);
    }

    const vente = venteResult.rows[0];
    const ancienStatut = vente.code_statut_vente;

    if (
      statut === VENTE_STATUTS.APPROUVEE &&
      !APPROVABLE_STATUSES.has(ancienStatut)
    ) {
      throw new VenteError(
        "Un dossier ne peut etre approuve qu'a partir du statut 'leve_recu'.",
        409
      );
    }

    if (
      statut === VENTE_STATUTS.REFUSEE &&
      !REFUSABLE_STATUSES.has(ancienStatut)
    ) {
      throw new VenteError(
        "Ce dossier ne peut plus etre refuse a ce stade.",
        409
      );
    }

    await client.query(
      `UPDATE vente
          SET code_statut_vente = $1,
              commentaire_admin_vente = $2,
              updated_at_vente = now()
        WHERE numero_vente = $3`,
      [
        statut,
        statut === VENTE_STATUTS.REFUSEE ? motif : null,
        numeroVente,
      ]
    );

    await enregistrerHistorique(client, {
      numeroVente,
      numeroCompte: numeroCompteCourant(req),
      action:
        statut === VENTE_STATUTS.APPROUVEE
          ? HISTORIQUE_ACTIONS.APPROBATION
          : HISTORIQUE_ACTIONS.REFUS,
      ancienStatut,
      nouveauStatut: statut,
      motif: statut === VENTE_STATUTS.REFUSEE ? motif : null,
    });

    await notifierVendeurDecision(client, {
      numeroVente,
      numeroCompte: vente.numero_compte,
      statut,
      motif: statut === VENTE_STATUTS.REFUSEE ? motif : null,
    });

    const detail = await getVenteDetail(client, numeroVente);
    await client.query("COMMIT");

    return res.status(200).json({
      message: `vente ${statut} successfully`,
      data: detail,
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendVenteError(res, error);
  } finally {
    client.release();
  }
};

/**
 * GET /api/vente/:id
 */
export const getOne = async (req, res) => {
  try {
    const numeroVente = parseVenteId(req.params.id);
    const detail = await getVenteDetail(pool, numeroVente);

    if (!detail) {
      return res.status(404).json({ error: "vente not found" });
    }

    const role = roleCourant(req);
    const numeroCompte = numeroCompteCourant(req);

    if (role === "ADMIN") {
      return res.status(200).json({
        message: "vente fetched successfully",
        data: detail,
      });
    }

    if (role === "USER") {
      if (detail.numero_compte !== numeroCompte) {
        return res.status(403).json({ error: "Acces refuse." });
      }
      return res.status(200).json({
        message: "vente fetched successfully",
        data: detail,
      });
    }

    if (role === "GEOM") {
      const affecte =
        detail.geometre?.numero_compte === numeroCompte &&
        LEVE_STATUSES.has(detail.statut.code);

      if (!affecte) {
        return res.status(403).json({ error: "Acces refuse." });
      }

      return res.status(200).json({
        message: "vente fetched successfully",
        data: toGeometreVente(detail),
      });
    }

    return res.status(403).json({ error: "Acces refuse." });
  } catch (error) {
    return sendVenteError(res, error);
  }
};

/**
 * GET /api/vente/:id/documents/:type
 * Sert le document en ligne (image ou PDF), sans exposer son chemin stocke.
 */
export const getDocument = async (req, res) => {
  try {
    const numeroVente = parseVenteId(req.params.id);
    const type = String(req.params.type || "").trim();

    if (!DOCUMENT_TYPES.has(type)) {
      throw new VenteError("Type de document inconnu.");
    }

    const result = await pool.query(
      `SELECT d.chemin_document,
              d.nom_original_document,
              d.mime_document,
              v.numero_compte
       FROM document_vente d
       JOIN vente v ON v.numero_vente = d.numero_vente
       WHERE d.numero_vente = $1 AND d.type_document = $2`,
      [numeroVente, type]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "document not found" });
    }

    const document = result.rows[0];
    const role = roleCourant(req);
    const proprietaire = document.numero_compte === numeroCompteCourant(req);

    if (role !== "ADMIN" && !(role === "USER" && proprietaire)) {
      return res.status(403).json({ error: "Acces refuse." });
    }

    if (isRemoteFile(document.chemin_document)) {
      return res.redirect(document.chemin_document);
    }

    const absolutePath = resolveUploadPath(document.chemin_document);
    if (!absolutePath) {
      console.error("Chemin de document invalide", document.chemin_document);
      return res.status(500).json({ error: "internal server error" });
    }

    try {
      await fs.access(absolutePath);
    } catch {
      return res.status(404).json({ error: "document not found" });
    }

    const filename = String(document.nom_original_document || "document").replace(
      /[\r\n"]/g,
      "_"
    );
    const asciiFilename = filename.replace(/[^\x20-\x7E]/g, "_");

    res.type(document.mime_document || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${asciiFilename}"; filename*=UTF-8''${encodeURIComponent(filename)}`
    );

    return res.sendFile(absolutePath);
  } catch (error) {
    return sendVenteError(res, error);
  }
};

/**
 * POST /api/vente/:id/leve
 * Recoit le leve du geometre, enregistre le polygone et controle les
 * empiètements avec les parcelles existantes.
 */
export const uploadLeve = async (req, res) => {
  const client = await pool.connect();

  try {
    const numeroVente = parseVenteId(req.params.id);
    const numeroGeometre = numeroCompteCourant(req);

    if (!req.file) {
      throw new VenteError("Le fichier de leve est requis.", 400);
    }

    if (!numeroGeometre) {
      throw new VenteError("Acces refuse.", 403);
    }

    const acces = await pool.query(
      `SELECT numero_geometre, code_statut_vente
         FROM vente
        WHERE numero_vente = $1`,
      [numeroVente]
    );

    if (acces.rows.length === 0) {
      throw new VenteError("Dossier de vente introuvable.", 404);
    }

    if (acces.rows[0].numero_geometre !== numeroGeometre) {
      throw new VenteError("Ce dossier ne vous est pas affecte.", 403);
    }

    if (!LEVE_STATUSES.has(acces.rows[0].code_statut_vente)) {
      throw new VenteError(
        "Le leve ne peut plus etre envoye pour ce dossier.",
        409
      );
    }

    const imported = await extractFeatures(
      req.file.buffer,
      req.file.originalname
    );
    const feature = imported.features[0];
    const geometrie = JSON.stringify(feature.geometry);

    await client.query("BEGIN");

    const venteResult = await client.query(
      `SELECT v.numero_vente,
              v.numero_parcelle,
              v.numero_compte,
              v.code_statut_vente,
              v.numero_geometre,
              v.prix_declare_vente,
              v.superficie_declaree_vente,
              v.litige_vente,
              v.statut_foncier_vente,
              f.nom_fokontany
         FROM vente v
         LEFT JOIN fokontany f ON f.code_fokontany = v.code_fokontany
        WHERE v.numero_vente = $1
        FOR UPDATE OF v`,
      [numeroVente]
    );

    if (venteResult.rows.length === 0) {
      throw new VenteError("Dossier de vente introuvable.", 404);
    }

    const vente = venteResult.rows[0];

    if (vente.numero_geometre !== numeroGeometre) {
      throw new VenteError("Ce dossier ne vous est pas affecte.", 403);
    }

    if (!LEVE_STATUSES.has(vente.code_statut_vente)) {
      throw new VenteError(
        "Le leve ne peut plus etre envoye pour ce dossier.",
        409
      );
    }

    const ancienStatut = vente.code_statut_vente;
    const correction = Boolean(vente.numero_parcelle);
    let numeroParcelle = vente.numero_parcelle;

    await client.query("SAVEPOINT avant_ecriture_parcelle");

    const statutJuridique = statutJuridiqueDepuisFoncier(
      vente.statut_foncier_vente
    );

    if (numeroParcelle) {
      await client.query(
        `UPDATE parcelle
            SET geom_parcelle = ST_Multi(
                  ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326))
                ),
                superficie_declaree_parcelle = $2,
                prix_parcelle = $3,
                statut_juridique_parcelle = $4,
                methode_leve_parcelle = 'digitalisation',
                date_leve_parcelle = CURRENT_DATE,
                litige_parcelle = $5
          WHERE numero_parcelle = $6`,
        [
          geometrie,
          vente.superficie_declaree_vente,
          vente.prix_declare_vente,
          statutJuridique,
          vente.litige_vente,
          numeroParcelle,
        ]
      );
    } else {
      numeroParcelle = await genererNumeroParcelle(client, {
        properties: feature.properties,
        nomFokontany: vente.nom_fokontany,
      });

      await client.query(
        `INSERT INTO parcelle (
           numero_parcelle,
           geom_parcelle,
           superficie_declaree_parcelle,
           prix_parcelle,
           statut_juridique_parcelle,
           methode_leve_parcelle,
           date_leve_parcelle,
           litige_parcelle,
           code_statut,
           numero_compte
         ) VALUES (
           $1,
           ST_Multi(ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($2), 4326))),
           $3,
           $4,
           $5,
           'digitalisation',
           CURRENT_DATE,
           $6,
           'disponible',
           $7
         )`,
        [
          numeroParcelle,
          geometrie,
          vente.superficie_declaree_vente,
          vente.prix_declare_vente,
          statutJuridique,
          vente.litige_vente,
          vente.numero_compte,
        ]
      );
    }

    const conflits = await client.query(
      `SELECT p.numero_parcelle,
              p.superficie_calculee_parcelle
         FROM parcelle p
        WHERE p.numero_parcelle <> $1
          AND ST_Intersects(
                p.geom_parcelle,
                ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)
              )
        ORDER BY p.numero_parcelle`,
      [numeroParcelle, geometrie]
    );

    if (conflits.rowCount > 0) {
      await client.query("ROLLBACK TO SAVEPOINT avant_ecriture_parcelle");

      const references = conflits.rows
        .map((parcelle) => parcelle.numero_parcelle)
        .join(", ");
      const motif = `Empiètement détecté avec les parcelles : ${references}.`;

      await client.query(
        `UPDATE vente
            SET code_statut_vente = $1,
                commentaire_admin_vente = $2,
                updated_at_vente = now()
          WHERE numero_vente = $3`,
        [VENTE_STATUTS.REFUSEE, motif, numeroVente]
      );

      await enregistrerHistorique(client, {
        numeroVente,
        numeroCompte: numeroGeometre,
        action: HISTORIQUE_ACTIONS.REFUS_AUTO,
        ancienStatut,
        nouveauStatut: VENTE_STATUTS.REFUSEE,
        motif,
      });

      await notifierVendeurDecision(client, {
        numeroVente,
        numeroCompte: vente.numero_compte,
        statut: VENTE_STATUTS.REFUSEE,
        motif,
      });

      const detail = await getVenteDetail(client, numeroVente);
      await client.query("COMMIT");

      return res.status(200).json({
        message: "leve refuse automatiquement",
        refus_automatique: {
          parcelles: conflits.rows,
        },
        data: toGeometreVente(detail),
      });
    }

    await client.query(
      `UPDATE vente
          SET numero_parcelle = $1,
              code_statut_vente = $2,
              commentaire_admin_vente = NULL,
              updated_at_vente = now()
        WHERE numero_vente = $3`,
      [numeroParcelle, VENTE_STATUTS.LEVE_RECU, numeroVente]
    );

    await enregistrerHistorique(client, {
      numeroVente,
      numeroCompte: numeroGeometre,
      action: correction
        ? HISTORIQUE_ACTIONS.LEVE_CORRECTION
        : HISTORIQUE_ACTIONS.LEVE,
      ancienStatut,
      nouveauStatut: VENTE_STATUTS.LEVE_RECU,
    });

    await notifierAdminsLeveRecu(client, {
      numeroVente,
      numeroParcelle,
    });

    const detail = await getVenteDetail(client, numeroVente);
    await client.query("COMMIT");

    return res.status(200).json({
      message: `leve enregistre pour la parcelle ${numeroParcelle}`,
      data: toGeometreVente(detail),
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    return sendVenteError(res, error);
  } finally {
    client.release();
  }
};

