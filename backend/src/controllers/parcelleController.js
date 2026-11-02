/**
 * Controller for parcelle operations.
 */
import pool from "../config/db.js";
import {
  AdminAreaError,
  resolveCommune,
  resolveFokontany,
  resolveRegion,
} from "../services/adminAreaResolver.js";

const ALLOWED_ORDER_COLUMNS = ["numero_parcelle", "prix_parcelle", "code_statut", "created_at_parcelle"];
const STATUTS_JURIDIQUES = ["titre", "certificat_foncier", "non_titre"];
const RESEAUX = ["route", "eau", "electricite"];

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
              r.nom_region as region, c.nom_commune as commune, f.nom_fokontany as fokontany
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

    // 2. Fetch environments (Networks and Risks)
    const envResult = await pool.query(
      `SELECT e.nom_environnement, e.type_environnement, e.categorie_environnement, e.niveau_environnement, f.distance_fournir
       FROM fournir f
       JOIN environnement e ON f.numero_environnement = e.numero_environnement
       WHERE f.numero_parcelle = $1`,
      [id]
    );

    // Separate networks and risks for the frontend
    const networks = envResult.rows.filter(e => e.categorie_environnement === 'reseau');
    const risks = envResult.rows.filter(e => e.categorie_environnement === 'risque');

    // 3. Calculate Estimated Total Cost (Business Logic)
    const price = parcelle.prix_parcelle || 0;
    const mutationFees = price * 0.02; // Example: 2%
    const boundaryFees = 500000; // Example flat fee
    const totalCost = price + mutationFees + boundaryFees;

    // 4. Build structured response for the requested blocks
    const responseData = {
      identification: {
        reference: parcelle.numero_parcelle,
        region: parcelle.region,
        commune: parcelle.commune,
        fokontany: parcelle.fokontany,
        photos: [], // Placeholder for future implementation
      },
      mainData: {
        surface: parcelle.superficie_calculee_parcelle,
        price: parcelle.prix_parcelle,
        status: parcelle.libelle_statut,
        lotPlan: null, // Placeholder
      },
      legalStatus: {
        type: parcelle.statut_juridique_parcelle,
        litige: parcelle.litige_parcelle,
        indivision: false, // Placeholder as not in DB
        geometreVerified: parcelle.methode_leve_parcelle === 'gnss',
      },
      securityScore: {
        value: parcelle.score_securite_parcelle,
        criteria: {
          legal: parcelle.statut_juridique_parcelle === 'titre',
          verified: parcelle.methode_leve_parcelle === 'gnss',
          noLitige: !parcelle.litige_parcelle,
          noOverlap: true, // Placeholder
        }
      },
      networks: networks.map(n => ({
        type: n.type_environnement,
        distance: n.distance_fournir,
        available: true
      })),
      equipment: [], // Placeholder: could be derived from environment with a different category
      risks: risks.map(r => ({
        type: r.type_environnement,
        level: r.niveau_environnement,
      })),
      estimatedCosts: {
        basePrice: price,
        mutationFees,
        boundaryFees,
        viabilityEstimation: 0, // Placeholder
        total: totalCost,
      },
      actions: ['favorite', 'alert', 'compare', 'visit', 'reserve']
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

export const getAll = async (req, res) => {
  try {
    const { orderBy, orderDir, region, commune, fokontany } = req.query;
    const statut = typeof req.query.statut === "string" ? req.query.statut : "";
    const statutJuridique =
      typeof req.query.statut_juridique === "string" ? req.query.statut_juridique : "";
    const reseau = typeof req.query.reseau === "string" ? req.query.reseau : "";

    if (statut) {
      const statutRes = await pool.query("SELECT 1 FROM statut WHERE code_statut = $1", [statut]);
      if (statutRes.rowCount === 0) {
        return res.status(400).json({ error: `statut inconnu: ${statut}` });
      }
    }
    if (statutJuridique && !STATUTS_JURIDIQUES.includes(statutJuridique)) {
      return res.status(400).json({
        error: `statut_juridique invalide: ${statutJuridique}`,
        allowed: STATUTS_JURIDIQUES,
      });
    }
    if (reseau && !RESEAUX.includes(reseau)) {
      return res.status(400).json({ error: `reseau invalide: ${reseau}`, allowed: RESEAUX });
    }

    let distanceMax = null;
    if (req.query.distance_max !== undefined) {
      distanceMax = Number(req.query.distance_max);
      if (!Number.isFinite(distanceMax) || distanceMax < 0) {
        return res.status(400).json({ error: "distance_max must be a positive number" });
      }
    }

    // Codes first, unique names only: an ambiguous admin name is a 400.
    const areaRegion = region ? await resolveRegion(region) : null;
    const areaCommune = commune
      ? await resolveCommune(commune, { regionCode: areaRegion?.code })
      : null;
    const areaFokontany = fokontany
      ? await resolveFokontany(fokontany, {
          communeCode: areaCommune?.code,
          regionCode: areaRegion?.code,
        })
      : null;

    const values = [];
    const conditions = [];

    // ST_Intersects (not ST_Within): a parcelle straddling two communes is
    // expected to appear in both communes' results.
    if (areaRegion) {
      values.push(areaRegion.code);
      conditions.push(
        `ST_Intersects(p.geom_parcelle, (SELECT geom_region FROM region WHERE code_region = $${values.length}))`
      );
    }
    if (areaCommune) {
      values.push(areaCommune.code);
      conditions.push(
        `ST_Intersects(p.geom_parcelle, (SELECT geom_commune FROM commune WHERE code_commune = $${values.length}))`
      );
    }
    if (areaFokontany) {
      values.push(areaFokontany.code);
      conditions.push(
        `ST_Intersects(p.geom_parcelle, (SELECT geom_fokontany FROM fokontany WHERE code_fokontany = $${values.length}))`
      );
    }

    if (statut) {
      values.push(statut);
      conditions.push(`p.code_statut = $${values.length}`);
    }
    if (statutJuridique) {
      values.push(statutJuridique);
      conditions.push(`p.statut_juridique_parcelle = $${values.length}`);
    }
    if (reseau || distanceMax !== null) {
      let exists = `EXISTS (
        SELECT 1 FROM fournir f
        JOIN environnement e ON e.numero_environnement = f.numero_environnement
        WHERE f.numero_parcelle = p.numero_parcelle`;
      if (reseau) {
        values.push(reseau);
        exists += ` AND e.type_environnement = $${values.length}`;
      }
      if (distanceMax !== null) {
        values.push(distanceMax);
        exists += ` AND f.distance_fournir <= $${values.length}`;
      }
      exists += ")";
      conditions.push(exists);
    }

    let query = `SELECT p.numero_parcelle, p.superficie_calculee_parcelle, p.superficie_declaree_parcelle,
                        p.prix_parcelle, p.statut_juridique_parcelle, p.reference_titre_parcelle,
                        p.methode_leve_parcelle, p.precision_cm_parcelle, p.date_leve_parcelle,
                        p.litige_parcelle, p.score_securite_parcelle, p.created_at_parcelle,
                        p.updated_at_parcelle, p.code_statut, p.numero_compte,
                        ST_AsGeoJSON(p.geom_parcelle) AS geom_json
                 FROM parcelle p`;

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }
    if (orderBy && ALLOWED_ORDER_COLUMNS.includes(orderBy)) {
      const dir = orderDir === "desc" ? "DESC" : "ASC";
      query += ` ORDER BY p.${orderBy} ${dir}`;
    }
    const result = await pool.query(query, values);
    const parcelles = result.rows.map((row) => {
      const parcelle = { ...row };
      parcelle.geom_parcelle = row.geom_json ? JSON.parse(row.geom_json) : null;
      delete parcelle.geom_json;
      return parcelle;
    });
    return res.status(200).json({ message: "parcelles fetched successfully", data: parcelles });
  } catch (error) {
    if (error instanceof AdminAreaError) {
      return res.status(400).json({
        error: error.message,
        param: error.param,
        candidates: error.candidates,
      });
    }
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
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
