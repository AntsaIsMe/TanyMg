/**
 * Local place suggestions, served by PostGIS only.
 *
 * The public Nominatim instance forbids autocompletion, so typing suggestions
 * are computed on the seeded parcelles and administrative areas (regions,
 * communes, fokontany). Matching ignores case and accents through
 * `f_unaccent` and combines exact codes, prefix matches, and a trigram
 * similarity score. Every result carries a bbox so the map can frame it.
 */
import pool from "../config/db.js";

const CODE_PREFIX_MIN_LENGTH = 4;

const SUGGESTIONS_SQL = `
WITH needle AS (SELECT f_unaccent(lower($1)) AS value),
matches AS (
  SELECT 'parcelle' AS level,
         p.numero_parcelle AS code,
         p.numero_parcelle AS name,
         p.numero_parcelle AS display_name,
         ST_Y(ST_PointOnSurface(p.geom_parcelle))::float8 AS lat,
         ST_X(ST_PointOnSurface(p.geom_parcelle))::float8 AS lon,
         ST_XMin(Box2D(p.geom_parcelle))::float8 AS min_lon,
         ST_YMin(Box2D(p.geom_parcelle))::float8 AS min_lat,
         ST_XMax(Box2D(p.geom_parcelle))::float8 AS max_lon,
         ST_YMax(Box2D(p.geom_parcelle))::float8 AS max_lat,
         CASE
           WHEN lower(p.numero_parcelle) = needle.value THEN 1.2
           WHEN left(lower(p.numero_parcelle), length(needle.value)) = needle.value THEN 1.0
           ELSE 0.5 + similarity(lower(p.numero_parcelle), needle.value)
         END AS score
    FROM parcelle p, needle
   WHERE p.geom_parcelle IS NOT NULL
     AND NOT ST_IsEmpty(p.geom_parcelle)
     AND (
       lower(p.numero_parcelle) = needle.value
       OR left(lower(p.numero_parcelle), length(needle.value)) = needle.value
       OR position(needle.value in lower(p.numero_parcelle)) > 0
     )

  UNION ALL

  SELECT 'region' AS level,
         r.code_region AS code,
         r.nom_region AS name,
         r.nom_region AS display_name,
         ST_Y(ST_PointOnSurface(r.geom_region))::float8,
         ST_X(ST_PointOnSurface(r.geom_region))::float8,
         ST_XMin(Box2D(r.geom_region))::float8,
         ST_YMin(Box2D(r.geom_region))::float8,
         ST_XMax(Box2D(r.geom_region))::float8,
         ST_YMax(Box2D(r.geom_region))::float8,
         CASE
           WHEN lower(r.code_region) = needle.value THEN 1.3
           WHEN length(needle.value) >= ${CODE_PREFIX_MIN_LENGTH}
             AND needle.value LIKE 'mg%'
             AND left(lower(r.code_region), length(needle.value)) = needle.value THEN 1.15
           ELSE similarity(f_unaccent(lower(r.nom_region)), needle.value) + 0.1
         END AS score
    FROM region r, needle
   WHERE f_unaccent(lower(r.nom_region)) % needle.value
      OR f_unaccent(lower(r.nom_region)) LIKE needle.value || '%'
      OR lower(r.code_region) = needle.value
      OR (
        length(needle.value) >= ${CODE_PREFIX_MIN_LENGTH}
        AND needle.value LIKE 'mg%'
        AND left(lower(r.code_region), length(needle.value)) = needle.value
      )

  UNION ALL

  SELECT 'commune',
         c.code_commune,
         c.nom_commune,
         c.nom_commune || ', ' || r.nom_region,
         ST_Y(ST_PointOnSurface(c.geom_commune))::float8,
         ST_X(ST_PointOnSurface(c.geom_commune))::float8,
         ST_XMin(Box2D(c.geom_commune))::float8,
         ST_YMin(Box2D(c.geom_commune))::float8,
         ST_XMax(Box2D(c.geom_commune))::float8,
         ST_YMax(Box2D(c.geom_commune))::float8,
         CASE
           WHEN lower(c.code_commune) = needle.value THEN 1.3
           WHEN length(needle.value) >= ${CODE_PREFIX_MIN_LENGTH}
             AND needle.value LIKE 'mg%'
             AND left(lower(c.code_commune), length(needle.value)) = needle.value THEN 1.05
           ELSE similarity(f_unaccent(lower(c.nom_commune)), needle.value) + 0.05
         END
    FROM commune c
    JOIN region r ON r.code_region = c.code_region, needle
   WHERE f_unaccent(lower(c.nom_commune)) % needle.value
      OR f_unaccent(lower(c.nom_commune)) LIKE needle.value || '%'
      OR lower(c.code_commune) = needle.value
      OR (
        length(needle.value) >= ${CODE_PREFIX_MIN_LENGTH}
        AND needle.value LIKE 'mg%'
        AND left(lower(c.code_commune), length(needle.value)) = needle.value
      )

  UNION ALL

  SELECT 'fokontany',
         f.code_fokontany,
         f.nom_fokontany,
         f.nom_fokontany || ', ' || c.nom_commune || ', ' || r.nom_region,
         ST_Y(ST_PointOnSurface(f.geom_fokontany))::float8,
         ST_X(ST_PointOnSurface(f.geom_fokontany))::float8,
         ST_XMin(Box2D(f.geom_fokontany))::float8,
         ST_YMin(Box2D(f.geom_fokontany))::float8,
         ST_XMax(Box2D(f.geom_fokontany))::float8,
         ST_YMax(Box2D(f.geom_fokontany))::float8,
         CASE
           WHEN lower(f.code_fokontany) = needle.value THEN 1.3
           WHEN length(needle.value) >= ${CODE_PREFIX_MIN_LENGTH}
             AND needle.value LIKE 'mg%'
             AND left(lower(f.code_fokontany), length(needle.value)) = needle.value THEN 0.95
           ELSE similarity(f_unaccent(lower(f.nom_fokontany)), needle.value)
         END
    FROM fokontany f
    JOIN commune c ON c.code_commune = f.code_commune
    JOIN region r ON r.code_region = c.code_region, needle
   WHERE f_unaccent(lower(f.nom_fokontany)) % needle.value
      OR f_unaccent(lower(f.nom_fokontany)) LIKE needle.value || '%'
      OR lower(f.code_fokontany) = needle.value
      OR (
        length(needle.value) >= ${CODE_PREFIX_MIN_LENGTH}
        AND needle.value LIKE 'mg%'
        AND left(lower(f.code_fokontany), length(needle.value)) = needle.value
      )
)
SELECT level, code, name, display_name, lat, lon, min_lon, min_lat, max_lon, max_lat
  FROM matches
 ORDER BY score DESC, length(name), name, code
 LIMIT $2
`;

/**
 * @param {string} query Partial place name, parcel number, or admin code (at
 * least 2 characters).
 * @param {number} limit Maximum number of suggestions.
 * @param {object} [options]
 * @param {import("pg").Pool|import("pg").PoolClient} [options.client]
 * @returns {Promise<Array<{level: string, code: string, name: string, display_name: string, lat: number, lon: number, bbox: {minLon: number, minLat: number, maxLon: number, maxLat: number}}>>}
 */
export async function findPlaceSuggestions(query, limit, { client = pool } = {}) {
  const result = await client.query(SUGGESTIONS_SQL, [query, limit]);
  return result.rows.map((row) => ({
    level: row.level,
    code: row.code,
    name: row.name,
    display_name: row.display_name,
    lat: Number(row.lat),
    lon: Number(row.lon),
    bbox: {
      minLon: Number(row.min_lon),
      minLat: Number(row.min_lat),
      maxLon: Number(row.max_lon),
      maxLat: Number(row.max_lat),
    },
  }));
}
