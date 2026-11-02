/**
 * Local place suggestions, served by PostGIS only.
 *
 * The public Nominatim instance forbids autocompletion, so typing suggestions
 * are computed on the administrative areas seeded in `db/admin_schema.sql`
 * (regions, communes, fokontany). Matching ignores case and accents through
 * `f_unaccent` and combines a trigram similarity score with a prefix match, so
 * both "antanan" and "ivandr" find something.
 */
import pool from "../config/db.js";

const SUGGESTIONS_SQL = `
WITH needle AS (SELECT f_unaccent(lower($1)) AS value),
matches AS (
  SELECT 'region' AS level,
         r.code_region AS code,
         r.nom_region AS name,
         r.nom_region AS display_name,
         ST_Y(ST_PointOnSurface(r.geom_region)) AS lat,
         ST_X(ST_PointOnSurface(r.geom_region)) AS lon,
         similarity(f_unaccent(lower(r.nom_region)), needle.value) + 0.1 AS score
    FROM region r, needle
   WHERE f_unaccent(lower(r.nom_region)) % needle.value
      OR f_unaccent(lower(r.nom_region)) LIKE needle.value || '%'

  UNION ALL

  SELECT 'commune',
         c.code_commune,
         c.nom_commune,
         c.nom_commune || ', ' || r.nom_region,
         ST_Y(ST_PointOnSurface(c.geom_commune)),
         ST_X(ST_PointOnSurface(c.geom_commune)),
         similarity(f_unaccent(lower(c.nom_commune)), needle.value) + 0.05
    FROM commune c
    JOIN region r ON r.code_region = c.code_region, needle
   WHERE f_unaccent(lower(c.nom_commune)) % needle.value
      OR f_unaccent(lower(c.nom_commune)) LIKE needle.value || '%'

  UNION ALL

  SELECT 'fokontany',
         f.code_fokontany,
         f.nom_fokontany,
         f.nom_fokontany || ', ' || c.nom_commune || ', ' || r.nom_region,
         ST_Y(ST_PointOnSurface(f.geom_fokontany)),
         ST_X(ST_PointOnSurface(f.geom_fokontany)),
         similarity(f_unaccent(lower(f.nom_fokontany)), needle.value)
    FROM fokontany f
    JOIN commune c ON c.code_commune = f.code_commune
    JOIN region r ON r.code_region = c.code_region, needle
   WHERE f_unaccent(lower(f.nom_fokontany)) % needle.value
      OR f_unaccent(lower(f.nom_fokontany)) LIKE needle.value || '%'
)
SELECT level, code, name, display_name, lat, lon
  FROM matches
 ORDER BY score DESC, length(name), name, code
 LIMIT $2
`;

/**
 * @param {string} query Partial place name (at least 2 characters).
 * @param {number} limit Maximum number of suggestions.
 * @param {object} [options]
 * @param {import("pg").Pool|import("pg").PoolClient} [options.client]
 * @returns {Promise<Array<{level: string, code: string, name: string, display_name: string, lat: number, lon: number}>>}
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
  }));
}
