/**
 * Controller for parcelle operations.
 */
import pool from "../config/db.js";
import { AdminAreaError } from "../services/adminAreaResolver.js";
import {
  ParcelleFilterError,
  buildParcelleFilters,
  orderClause,
  whereClause,
} from "../services/parcelleQuery.js";

function sendParcelleQueryError(res, error) {
  if (error instanceof AdminAreaError) {
    return res.status(400).json({
      error: error.message,
      param: error.param,
      candidates: error.candidates,
    });
  }
  if (error instanceof ParcelleFilterError) {
    const body = { error: error.message };
    if (error.allowed) body.allowed = error.allowed;
    return res.status(400).json(body);
  }
  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

async function getParcelleGeoJson(client, numeroParcelle) {
  const geoRes = await client.query(
    `SELECT ST_AsGeoJSON(geom_parcelle) AS geom_json FROM parcelle WHERE numero_parcelle = $1`,
    [numeroParcelle]
  );
  if (geoRes.rows.length === 0) {
    return null;
  }
  return JSON.parse(geoRes.rows[0].geom_json);
}

export const create = async (req, res) => {
  try {
    const {
      numero_parcelle,
      geom_parcelle,
      geometry,
      superficie_declaree_parcelle,
      prix_parcelle,
      statut_juridique_parcelle,
      reference_titre_parcelle,
      methode_leve_parcelle,
      precision_cm_parcelle,
      date_leve_parcelle,
      litige_parcelle,
      score_securite_parcelle,
      code_statut,
      numero_compte
    } = req.body;

    const geomInput = geom_parcelle || geometry;
    if (!numero_parcelle || !geomInput || !statut_juridique_parcelle || !methode_leve_parcelle || !code_statut || !numero_compte) {
      return res.status(400).json({ error: "numero_parcelle, geometry, statut_juridique_parcelle, methode_leve_parcelle, code_statut and numero_compte are required" });
    }

    if (typeof geomInput === "object" && geomInput.type && geomInput.type !== "MultiPolygon") {
      return res.status(400).json({ error: "geometry type must be MultiPolygon" });
    }

    const geomJson = typeof geomInput === "string" ? geomInput : JSON.stringify(geomInput);

    const result = await pool.query(
      `INSERT INTO parcelle (
         numero_parcelle, geom_parcelle, superficie_declaree_parcelle, prix_parcelle,
         statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
         precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
         code_statut, numero_compte
       ) VALUES (
         $1, ST_SetSRID(ST_GeomFromGeoJSON($2), 4326), $3, $4,
         $5, $6, $7,
         $8, $9, $10, $11,
         $12, $13
       )
       RETURNING numero_parcelle, superficie_calculee_parcelle, superficie_declaree_parcelle, prix_parcelle,
                 statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
                 precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
                 created_at_parcelle, updated_at_parcelle, code_statut, numero_compte`,
      [
        numero_parcelle,
        geomJson,
        superficie_declaree_parcelle || null,
        prix_parcelle || null,
        statut_juridique_parcelle,
        reference_titre_parcelle || null,
        methode_leve_parcelle,
        precision_cm_parcelle || null,
        date_leve_parcelle || null,
        litige_parcelle === undefined ? false : litige_parcelle,
        score_securite_parcelle || null,
        code_statut,
        numero_compte
      ]
    );

    const parcelle = result.rows[0];
    parcelle.geom_parcelle = await getParcelleGeoJson(pool, parcelle.numero_parcelle);

    return res.status(201).json({ message: "parcelle created successfully", data: parcelle });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

export const getOne = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Fetch basic parcelle data + Location and Statut
    const result = await pool.query(
      `SELECT p.*,
              s.libelle_statut, s.couleur_statut,
              r.nom_region as region, c.nom_commune as commune, f.nom_fokontany as fokontany,
              ST_Y(ST_PointOnSurface(p.geom_parcelle)) AS centre_lat,
              ST_X(ST_PointOnSurface(p.geom_parcelle)) AS centre_lon
       FROM parcelle p
       LEFT JOIN statut s ON p.code_statut = s.code_statut
       LEFT JOIN region r ON ST_Intersects(p.geom_parcelle, r.geom_region)
       LEFT JOIN commune c ON ST_Intersects(p.geom_parcelle, c.geom_commune)
       LEFT JOIN fokontany f ON ST_Intersects(p.geom_parcelle, f.geom_fokontany)
       WHERE p.numero_parcelle = $1
       LIMIT 1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "parcelle not found" });
    }
    const parcelle = result.rows[0];

    const centreLat = Number(parcelle.centre_lat ?? 0);
    const centreLon = Number(parcelle.centre_lon ?? 0);
    const centre = Number.isFinite(centreLat) && Number.isFinite(centreLon) ? { lat: centreLat, lon: centreLon } : null;

    // 2. Fetch environments (networks only: risks were removed from the fiche)
    const envResult = await pool.query(
      `SELECT e.type_environnement, f.distance_fournir
       FROM fournir f
       JOIN environnement e ON f.numero_environnement = e.numero_environnement
       WHERE f.numero_parcelle = $1
         AND e.categorie_environnement = 'reseau'`,
      [id]
    );

    const networks = envResult.rows;

    // 2 bis. Latest sale declaration for this parcelle: these are the values the
    // owner provided when the parcel was registered. Seeded parcelles have no
    // vente, so the fiche falls back to the parcel columns.
    const declarationResult = await pool.query(
      `SELECT lieu_dit,
              prix_declare_vente,
              superficie_declaree_vente,
              statut_foncier_vente,
              duplicata_titre_vente
         FROM vente
        WHERE numero_parcelle = $1
        ORDER BY created_at_vente DESC
        LIMIT 1`,
      [id]
    );
    const declaration = declarationResult.rows[0] ?? null;

    // 3. Calculate Estimated Total Cost (Business Logic)
    const price = parcelle.prix_parcelle || 0;
    const mutationFees = price * 0.02; // Example: 2%
    const boundaryFees = 500000; // Example flat fee
    const totalCost = price + mutationFees + boundaryFees;

    // 4. Build structured response for the requested blocks
    const responseData = {
      numero_parcelle: parcelle.numero_parcelle,
      code_statut: parcelle.code_statut,
      libelle_statut: parcelle.libelle_statut,
      couleur_statut: parcelle.couleur_statut,
      numero_compte: parcelle.numero_compte,
      centre,
      identification: {
        reference: parcelle.numero_parcelle,
        region: parcelle.region,
        commune: parcelle.commune,
        fokontany: parcelle.fokontany,
        lieu_dit: declaration?.lieu_dit ?? null,
        photos: [], // Placeholder for future implementation
      },
      mainData: {
        // Surface declared at registration first; the surveyed area stays
        // available as a secondary value.
        surface: parcelle.superficie_calculee_parcelle,
        surfaceDeclaree:
          declaration?.superficie_declaree_vente ??
          parcelle.superficie_declaree_parcelle,
        price: declaration?.prix_declare_vente ?? parcelle.prix_parcelle,
        status: parcelle.libelle_statut,
        lotPlan: null, // Placeholder
      },
      legalStatus: {
        type: parcelle.statut_juridique_parcelle,
        statutFoncier: declaration?.statut_foncier_vente ?? null,
        duplicataTitre: declaration?.duplicata_titre_vente ?? false,
        litige: parcelle.litige_parcelle,
      },
      networks: networks.map(n => ({
        type: n.type_environnement,
        distance: n.distance_fournir,
        available: true
      })),
      equipment: [], // Placeholder: could be derived from environment with a different category
      estimatedCosts: {
        basePrice: price,
        mutationFees,
        boundaryFees,
        viabilityEstimation: 0, // Placeholder
        total: totalCost,
      },
    };

    // Keep geometry for the map if needed
    const geoRes = await pool.query(`SELECT ST_AsGeoJSON(geom_parcelle) AS geom_json FROM parcelle WHERE numero_parcelle = $1`, [id]);
    responseData.geometry = geoRes.rows[0]?.geom_json ? JSON.parse(geoRes.rows[0].geom_json) : null;

    return res.status(200).json({ message: "parcelle details fetched successfully", data: responseData });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

function parsePage(value) {
  if (value === undefined || value === "") return 1;
  const page = Number(value);
  if (!Number.isInteger(page) || page < 1) {
    throw new ParcelleFilterError("page must be a positive integer");
  }
  return page;
}

function parseLimit(value) {
  if (value === undefined || value === "") return 10;
  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new ParcelleFilterError("limit must be an integer between 1 and 50");
  }
  return limit;
}

export const getAll = async (req, res) => {
  try {
    const { values, conditions } = await buildParcelleFilters(req.query);

    const query = `SELECT p.numero_parcelle, p.superficie_calculee_parcelle, p.superficie_declaree_parcelle,
                        p.prix_parcelle, p.statut_juridique_parcelle, p.reference_titre_parcelle,
                        p.methode_leve_parcelle, p.precision_cm_parcelle, p.date_leve_parcelle,
                        p.litige_parcelle, p.score_securite_parcelle, p.created_at_parcelle,
                        p.updated_at_parcelle, p.code_statut, p.numero_compte,
                        ST_AsGeoJSON(p.geom_parcelle) AS geom_json
                 FROM parcelle p${whereClause(conditions)}${orderClause(req.query)}`;

    const result = await pool.query(query, values);
    const parcelles = result.rows.map((row) => {
      const parcelle = { ...row };
      parcelle.geom_parcelle = row.geom_json ? JSON.parse(row.geom_json) : null;
      delete parcelle.geom_json;
      return parcelle;
    });
    return res.status(200).json({ message: "parcelles fetched successfully", data: parcelles });
  } catch (error) {
    return sendParcelleQueryError(res, error);
  }
};

export const getList = async (req, res) => {
  try {
    const page = parsePage(req.query.page);
    const limit = parseLimit(req.query.limit);
    const { values, conditions } = await buildParcelleFilters(req.query);
    const where = whereClause(conditions);

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM parcelle p${where}`,
      values
    );
    const total = countResult.rows[0].total;

    const limitIndex = values.length + 1;
    const offsetIndex = values.length + 2;
    const rowsResult = await pool.query(
      `SELECT p.numero_parcelle,
              p.prix_parcelle,
              p.superficie_calculee_parcelle,
              p.statut_juridique_parcelle,
              p.code_statut,
              s.libelle_statut,
              s.couleur_statut,
              (SELECT r.nom_region
                 FROM region r
                WHERE ST_Intersects(p.geom_parcelle, r.geom_region)
                ORDER BY ST_Area(ST_Intersection(p.geom_parcelle, r.geom_region)) DESC,
                         r.code_region
                LIMIT 1) AS region,
              (SELECT c.nom_commune
                 FROM commune c
                WHERE ST_Intersects(p.geom_parcelle, c.geom_commune)
                ORDER BY ST_Area(ST_Intersection(p.geom_parcelle, c.geom_commune)) DESC,
                         c.code_commune
                LIMIT 1) AS commune,
              (SELECT f.nom_fokontany
                 FROM fokontany f
                WHERE ST_Intersects(p.geom_parcelle, f.geom_fokontany)
                ORDER BY ST_Area(ST_Intersection(p.geom_parcelle, f.geom_fokontany)) DESC,
                         f.code_fokontany
                LIMIT 1) AS fokontany
         FROM parcelle p
         LEFT JOIN statut s ON s.code_statut = p.code_statut
         ${where}${orderClause(req.query)}
         LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
      [...values, limit, (page - 1) * limit]
    );

    return res.status(200).json({
      message: "parcelles fetched successfully",
      data: rowsResult.rows,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return sendParcelleQueryError(res, error);
  }
};

export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const geomInput = body.geom_parcelle || body.geometry;
    const values = [];
    const sets = [];

    if (body.superficie_declaree_parcelle !== undefined) { values.push(body.superficie_declaree_parcelle); sets.push(`superficie_declaree_parcelle = $${values.length}`); }
    if (body.prix_parcelle !== undefined) { values.push(body.prix_parcelle); sets.push(`prix_parcelle = $${values.length}`); }
    if (body.statut_juridique_parcelle !== undefined) { values.push(body.statut_juridique_parcelle); sets.push(`statut_juridique_parcelle = $${values.length}`); }
    if (body.reference_titre_parcelle !== undefined) { values.push(body.reference_titre_parcelle); sets.push(`reference_titre_parcelle = $${values.length}`); }
    if (body.methode_leve_parcelle !== undefined) { values.push(body.methode_leve_parcelle); sets.push(`methode_leve_parcelle = $${values.length}`); }
    if (body.precision_cm_parcelle !== undefined) { values.push(body.precision_cm_parcelle); sets.push(`precision_cm_parcelle = $${values.length}`); }
    if (body.date_leve_parcelle !== undefined) { values.push(body.date_leve_parcelle); sets.push(`date_leve_parcelle = $${values.length}`); }
    if (body.litige_parcelle !== undefined) { values.push(body.litige_parcelle); sets.push(`litige_parcelle = $${values.length}`); }
    if (body.score_securite_parcelle !== undefined) { values.push(body.score_securite_parcelle); sets.push(`score_securite_parcelle = $${values.length}`); }
    if (body.code_statut !== undefined) { values.push(body.code_statut); sets.push(`code_statut = $${values.length}`); }
    if (body.numero_compte !== undefined) { values.push(body.numero_compte); sets.push(`numero_compte = $${values.length}`); }
    if (geomInput !== undefined) {
      if (typeof geomInput === "object" && geomInput.type && geomInput.type !== "MultiPolygon") {
        return res.status(400).json({ error: "geometry type must be MultiPolygon" });
      }
      const geomJson = typeof geomInput === "string" ? geomInput : JSON.stringify(geomInput);
      values.push(geomJson);
      sets.push(`geom_parcelle = ST_SetSRID(ST_GeomFromGeoJSON($${values.length}), 4326)`);
    }

    if (sets.length === 0) {
      return res.status(400).json({ error: "no fields to update" });
    }

    values.push(id);
    const query = `UPDATE parcelle SET ${sets.join(", ")} WHERE numero_parcelle = $${values.length} RETURNING numero_parcelle`;
    const result = await pool.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "parcelle not found" });
    }

    const parcelleRes = await pool.query(
      `SELECT numero_parcelle, superficie_calculee_parcelle, superficie_declaree_parcelle, prix_parcelle,
              statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
              precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
              created_at_parcelle, updated_at_parcelle, code_statut, numero_compte
       FROM parcelle WHERE numero_parcelle = $1`,
      [id]
    );
    const parcelle = parcelleRes.rows[0];
    parcelle.geom_parcelle = await getParcelleGeoJson(pool, id);
    return res.status(200).json({ message: "parcelle updated successfully", data: parcelle });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};

export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM parcelle WHERE numero_parcelle = $1 RETURNING numero_parcelle`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "parcelle not found" });
    }
    return res.status(200).json({ message: "parcelle deleted successfully", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
};
