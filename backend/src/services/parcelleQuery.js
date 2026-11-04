/**
 * Filtres et tri partagés par les endpoints de liste des parcelles.
 *
 * Les conditions utilisent l'alias `p` et poussent leurs valeurs dans l'ordre,
 * donc chaque appel repart de `$1`. Les handlers doivent partir de
 * `FROM parcelle p`.
 */
import pool from "../config/db.js";
import {
  resolveCommune,
  resolveFokontany,
  resolveRegion,
} from "./adminAreaResolver.js";

export const STATUTS_JURIDIQUES = ["titre", "certificat_foncier", "non_titre"];
export const RESEAUX = ["route", "eau", "electricite"];
export const ORDER_COLUMNS = [
  "numero_parcelle",
  "prix_parcelle",
  "code_statut",
  "created_at_parcelle",
];

export class ParcelleFilterError extends Error {
  constructor(message, { allowed } = {}) {
    super(message);
    this.name = "ParcelleFilterError";
    this.allowed = allowed;
  }
}

export async function buildParcelleFilters(query) {
  const { region, commune, fokontany } = query;
  const q = typeof query.q === "string" ? query.q.trim() : "";
  const statut = typeof query.statut === "string" ? query.statut : "";
  const statutJuridique =
    typeof query.statut_juridique === "string" ? query.statut_juridique : "";
  const reseau = typeof query.reseau === "string" ? query.reseau : "";

  if (q.length > 100) {
    throw new ParcelleFilterError("q must be at most 100 characters");
  }
  if (statut) {
    const statutRes = await pool.query(
      "SELECT 1 FROM statut WHERE code_statut = $1",
      [statut]
    );
    if (statutRes.rowCount === 0) {
      throw new ParcelleFilterError(`statut inconnu: ${statut}`);
    }
  }
  if (statutJuridique && !STATUTS_JURIDIQUES.includes(statutJuridique)) {
    throw new ParcelleFilterError(
      `statut_juridique invalide: ${statutJuridique}`,
      { allowed: STATUTS_JURIDIQUES }
    );
  }
  if (reseau && !RESEAUX.includes(reseau)) {
    throw new ParcelleFilterError(`reseau invalide: ${reseau}`, {
      allowed: RESEAUX,
    });
  }

  let distanceMax = null;
  if (query.distance_max !== undefined) {
    distanceMax = Number(query.distance_max);
    if (!Number.isFinite(distanceMax) || distanceMax < 0) {
      throw new ParcelleFilterError("distance_max must be a positive number");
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

  if (q) {
    values.push(`%${q}%`);
    conditions.push(
      `(f_unaccent(lower(p.numero_parcelle)) LIKE f_unaccent(lower($${values.length}))
        OR f_unaccent(lower(coalesce(p.reference_titre_parcelle, ''))) LIKE f_unaccent(lower($${values.length})))`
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

  return { values, conditions };
}

export function whereClause(conditions) {
  return conditions.length > 0 ? ` WHERE ${conditions.join(" AND ")}` : "";
}

export function orderClause(query) {
  const column = ORDER_COLUMNS.includes(query.orderBy)
    ? query.orderBy
    : "numero_parcelle";
  const direction = query.orderDir === "desc" ? "DESC" : "ASC";
  return ` ORDER BY p.${column} ${direction}`;
}
