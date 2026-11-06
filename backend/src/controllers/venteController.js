/**
 * Controller du depot de vente : apercu du terrain, creation de la parcelle
 * et du dossier, consultation et telechargement des documents.
 */
import fs from "node:fs/promises";
import pool from "../config/db.js";
import {
  TerrainImportError,
  extractFeatures,
  readPropertyNumber,
  selectFeature,
} from "../services/geojsonImport.js";
import {
  removeVenteDirectory,
  removeVenteDocument,
  resolveUploadPath,
  saveVenteDocument,
} from "../services/venteStorage.js";

const LEGAL_STATUSES = new Set(["titre", "certificat_foncier", "non_titre"]);
const SURVEY_METHODS = new Set(["gnss", "digitalisation", "plan_existant"]);
const VENTE_STATUSES = new Set(["en_attente", "approuvee", "refusee", "terminee"]);
const DOCUMENT_TYPES = new Set(["notoriete", "cin_recto", "cin_verso"]);
const REQUIRED_DOCUMENTS = ["notoriete", "cin_recto", "cin_verso"];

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
      error: "La reference de parcelle est deja utilisee.",
    });
  }

  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

function fileFor(req, field) {
  return req.files?.[field]?.[0] || null;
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

function parseOptionalInteger(value, label, { min = 0 } = {}) {
  const number = parseOptionalNumber(value, label, { min });
  if (number === null) return null;
  if (!Number.isInteger(number)) {
    throw new VenteError(`${label} doit etre un nombre entier.`);
  }
  return number;
}

function parseBoolean(value, fallback = false) {
  if (value === undefined || value === null || value === "") return fallback;

  const normalized = String(value).toLowerCase();
  if (["true", "1", "on", "oui"].includes(normalized)) return true;
  if (["false", "0", "off", "non"].includes(normalized)) return false;

  throw new VenteError("litige_parcelle doit etre un booleen.");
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

function optionalDate(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }

  const date = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new VenteError("La date de leve doit etre au format AAAA-MM-JJ.");
  }
  return date;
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

function optionalReference(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }

  const reference = String(value).trim();
  if (!/^[A-Za-z0-9_-]{1,30}$/.test(reference)) {
    throw new VenteError(
      "La reference doit contenir 1 a 30 caracteres : lettres, chiffres, tiret ou underscore."
    );
  }
  return reference;
}

function parseVenteId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new VenteError("Identifiant de vente invalide.");
  }
  return id;
}

function requiredDocumentFiles(req) {
  const files = {};
  for (const type of REQUIRED_DOCUMENTS) {
    const file = fileFor(req, `document_${type}`);
    if (!file) {
      throw new VenteError(
        "Les trois documents sont requis : notoriete, CIN recto et CIN verso."
      );
    }
    files[type] = file;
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
            v.created_at_vente,
            v.updated_at_vente,
            p.prix_parcelle,
            p.superficie_calculee_parcelle,
            p.superficie_declaree_parcelle,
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
     JOIN parcelle p ON p.numero_parcelle = v.numero_parcelle
     JOIN statut_vente sv ON sv.code_statut_vente = v.code_statut_vente
     LEFT JOIN statut s ON s.code_statut = p.code_statut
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

  return {
    numero_vente: row.numero_vente,
    numero_parcelle: row.numero_parcelle,
    numero_compte: row.numero_compte,
    statut: {
      code: row.code_statut_vente,
      libelle: row.libelle_statut_vente,
      couleur: row.couleur_statut_vente,
    },
    created_at_vente: row.created_at_vente,
    updated_at_vente: row.updated_at_vente,
    parcelle: {
      numero_parcelle: row.numero_parcelle,
      prix_parcelle: row.prix_parcelle,
      superficie_calculee_parcelle: row.superficie_calculee_parcelle,
      superficie_declaree_parcelle: row.superficie_declaree_parcelle,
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
    },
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
 * Cree la parcelle (statut disponible) et le dossier de vente (en_attente).
 */
export const create = async (req, res) => {
  const client = await pool.connect();
  const savedFiles = [];
  let numeroVente = null;

  try {
    const terrain = fileFor(req, "document_terrain");
    if (!terrain) {
      throw new VenteError("Le document terrain est requis.");
    }
    const documents = requiredDocumentFiles(req);

    const featureIndex = Number(req.body.feature_index ?? 0);
    if (!Number.isInteger(featureIndex) || featureIndex < 0) {
      throw new VenteError("L'index de la parcelle choisie est invalide.");
    }

    const imported = await extractFeatures(terrain.buffer, terrain.originalname);
    const feature = selectFeature(imported, featureIndex);

    const prixParcelle =
      parseOptionalNumber(req.body.prix_parcelle, "Le prix") ??
      readPropertyNumber(feature.properties, ["prix", "price"]);
    if (prixParcelle === null) {
      throw new VenteError("Le prix de la parcelle est requis.");
    }

    const superficieDeclaree =
      parseOptionalNumber(
        req.body.superficie_declaree_parcelle,
        "La superficie declaree"
      ) ??
      readPropertyNumber(feature.properties, [
        "superficie",
        "surface",
        "area",
      ]);

    const statutJuridique = enumValue(
      req.body.statut_juridique_parcelle,
      LEGAL_STATUSES,
      "non_titre",
      "Le statut juridique"
    );
    const methodeLeve = enumValue(
      req.body.methode_leve_parcelle,
      SURVEY_METHODS,
      "digitalisation",
      "La methode de leve"
    );
    const referenceTitre = optionalString(
      req.body.reference_titre_parcelle,
      100,
      "La reference du titre"
    );
    const precisionCm = parseOptionalInteger(
      req.body.precision_cm_parcelle,
      "La precision du leve"
    );
    const dateLeve = optionalDate(req.body.date_leve_parcelle);
    const litige = parseBoolean(req.body.litige_parcelle, false);
    const referenceChoisie = optionalReference(req.body.reference_parcelle);

    const sellerTelephone =
      process.env.VENTE_DEFAULT_SELLER_TELEPHONE || "0344980505";

    await client.query("BEGIN");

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
    const numeroCompte = seller.rows[0].numero_compte;

    let numeroParcelle = referenceChoisie;
    if (numeroParcelle) {
      const existing = await client.query(
        `SELECT 1 FROM parcelle WHERE numero_parcelle = $1`,
        [numeroParcelle]
      );
      if (existing.rowCount > 0) {
        throw new VenteError(
          `La reference ${numeroParcelle} est deja utilisee.`,
          409
        );
      }
    } else {
      const sequence = await client.query(
        `SELECT nextval('parcelle_vente_seq') AS valeur`
      );
      numeroParcelle = `PARC-VENTE-${String(sequence.rows[0].valeur).padStart(3, "0")}`;
    }

    const parcelleResult = await client.query(
      `INSERT INTO parcelle (
         numero_parcelle,
         geom_parcelle,
         superficie_declaree_parcelle,
         prix_parcelle,
         statut_juridique_parcelle,
         reference_titre_parcelle,
         methode_leve_parcelle,
         precision_cm_parcelle,
         date_leve_parcelle,
         litige_parcelle,
         code_statut,
         numero_compte
       ) VALUES (
         $1,
         ST_Multi(
           ST_CollectionExtract(
             ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)),
             3
           )
         ),
         $3, $4, $5, $6, $7, $8, $9, $10, 'disponible', $11
       )
       RETURNING numero_parcelle`,
      [
        numeroParcelle,
        JSON.stringify(feature.geometry),
        superficieDeclaree,
        prixParcelle,
        statutJuridique,
        referenceTitre,
        methodeLeve,
        precisionCm,
        dateLeve,
        litige,
        numeroCompte,
      ]
    );

    const venteResult = await client.query(
      `INSERT INTO vente (numero_parcelle, numero_compte, code_statut_vente)
       VALUES ($1, $2, 'en_attente')
       RETURNING numero_vente, created_at_vente`,
      [parcelleResult.rows[0].numero_parcelle, numeroCompte]
    );
    numeroVente = venteResult.rows[0].numero_vente;

    for (const type of REQUIRED_DOCUMENTS) {
      const saved = await saveVenteDocument(documents[type], numeroVente, type);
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
          documents[type].originalname.slice(0, 255),
          documents[type].mimetype,
          documents[type].size,
        ]
      );
    }

    await client.query("COMMIT");

    const detail = await getVenteDetail(client, numeroVente);
    return res.status(201).json({
      message: "vente created successfully",
      data: detail,
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    for (const absolutePath of savedFiles) {
      await removeVenteDocument(absolutePath);
    }
    if (numeroVente) {
      await removeVenteDirectory(numeroVente);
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
    if (statut && !VENTE_STATUSES.has(statut)) {
      throw new VenteError("Statut de vente inconnu.");
    }

    const values = [];
    let where = "";
    if (statut) {
      values.push(statut);
      where = `WHERE v.code_statut_vente = $${values.length}`;
    }

    const result = await pool.query(
      `SELECT v.numero_vente,
              v.numero_parcelle,
              v.numero_compte,
              v.code_statut_vente,
              sv.libelle_statut_vente,
              sv.couleur_statut_vente,
              v.created_at_vente,
              p.prix_parcelle,
              p.superficie_calculee_parcelle,
              p.superficie_declaree_parcelle,
              p.code_statut,
              s.libelle_statut,
              s.couleur_statut
       FROM vente v
       JOIN parcelle p ON p.numero_parcelle = v.numero_parcelle
       JOIN statut_vente sv ON sv.code_statut_vente = v.code_statut_vente
       LEFT JOIN statut s ON s.code_statut = p.code_statut
       ${where}
       ORDER BY v.created_at_vente DESC, v.numero_vente DESC`,
      values
    );

    const data = result.rows.map((row) => ({
      numero_vente: row.numero_vente,
      numero_parcelle: row.numero_parcelle,
      numero_compte: row.numero_compte,
      statut: {
        code: row.code_statut_vente,
        libelle: row.libelle_statut_vente,
        couleur: row.couleur_statut_vente,
      },
      created_at_vente: row.created_at_vente,
      parcelle: {
        numero_parcelle: row.numero_parcelle,
        prix_parcelle: row.prix_parcelle,
        superficie_calculee_parcelle: row.superficie_calculee_parcelle,
        superficie_declaree_parcelle: row.superficie_declaree_parcelle,
        code_statut: row.code_statut,
        libelle_statut: row.libelle_statut,
        couleur_statut: row.couleur_statut,
      },
    }));

    return res.status(200).json({
      message: "ventes fetched successfully",
      data,
    });
  } catch (error) {
    return sendVenteError(res, error);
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

    return res.status(200).json({
      message: "vente fetched successfully",
      data: detail,
    });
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
      `SELECT chemin_document, nom_original_document, mime_document
       FROM document_vente
       WHERE numero_vente = $1 AND type_document = $2`,
      [numeroVente, type]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "document not found" });
    }

    const document = result.rows[0];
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
