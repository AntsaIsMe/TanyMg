/**
 * Resolves administrative areas (region, commune, fokontany) from a code or a
 * name.
 *
 * Codes (MG11, MG11122001, MG11122001006) are the reference and always win.
 * Names are accepted only when they designate exactly one area, ignoring case
 * and accents (`f_unaccent`). An ambiguous name is a 400 with the candidate
 * codes, an unknown one a 400 too: silently picking the first match would give
 * wrong coordinates, which is unacceptable for land data.
 */
import pool from "../config/db.js";

export const ADMIN_LEVELS = ["region", "commune", "fokontany"];

export class AdminAreaError extends Error {
  constructor(message, { param, candidates = [] } = {}) {
    super(message);
    this.name = "AdminAreaError";
    this.param = param;
    this.candidates = candidates;
  }
}

const LEVEL_CONFIG = {
  region: {
    table: "region",
    codeColumn: "code_region",
    nameColumn: "nom_region",
    geomColumn: "geom_region",
    joins: "",
    scopes: [],
  },
  commune: {
    table: "commune",
    codeColumn: "code_commune",
    nameColumn: "nom_commune",
    geomColumn: "geom_commune",
    joins: "",
    scopes: [{ column: "code_region", key: "regionCode" }],
  },
  fokontany: {
    table: "fokontany",
    codeColumn: "code_fokontany",
    nameColumn: "nom_fokontany",
    geomColumn: "geom_fokontany",
    joins: "JOIN commune c ON c.code_commune = f.code_commune",
    scopes: [
      { column: "c.code_region", key: "regionCode" },
      { column: "f.code_commune", key: "communeCode" },
    ],
  },
};

const PREFIXES = { region: "r", commune: "c", fokontany: "f" };

const LABELS = {
  region: { one: "région", many: "régions", article: "Aucune" },
  commune: { one: "commune", many: "communes", article: "Aucune" },
  fokontany: { one: "fokontany", many: "fokontany", article: "Aucun" },
};

const GEOM_COLUMN = {
  region: "geom_region",
  commune: "geom_commune",
  fokontany: "geom_fokontany",
};

const CODE_COLUMN = {
  region: "code_region",
  commune: "code_commune",
  fokontany: "code_fokontany",
};

function configFor(level) {
  const config = LEVEL_CONFIG[level];
  if (!config) {
    throw new AdminAreaError(`Niveau administratif inconnu: ${level}`, { param: level });
  }
  return config;
}

function scopeClause(config, scope, values) {
  const conditions = [];
  for (const item of config.scopes) {
    values.push(scope[item.key] || null);
    conditions.push(`($${values.length}::text IS NULL OR ${item.column} = $${values.length})`);
  }
  return conditions;
}

function selectClause(level, config) {
  const alias = PREFIXES[level];
  const geom = level === "region" ? config.geomColumn : `${alias}.${config.geomColumn}`;
  return `SELECT ${alias}.${config.codeColumn} AS code,
                 ${alias}.${config.nameColumn} AS name,
                 ST_XMin(Box2D(${geom}))::float8 AS min_lon,
                 ST_YMin(Box2D(${geom}))::float8 AS min_lat,
                 ST_XMax(Box2D(${geom}))::float8 AS max_lon,
                 ST_YMax(Box2D(${geom}))::float8 AS max_lat`;
}

function toArea(level, row) {
  return {
    level,
    code: row.code,
    name: row.name,
    bbox: {
      minLon: row.min_lon,
      minLat: row.min_lat,
      maxLon: row.max_lon,
      maxLat: row.max_lat,
    },
  };
}

async function findByCode(client, level, code, scope) {
  const config = configFor(level);
  const alias = PREFIXES[level];
  const values = [code];
  const conditions = [`${alias}.${config.codeColumn} = $1`, ...scopeClause(config, scope, values)];
  const result = await client.query(
    `${selectClause(level, config)}
       FROM ${config.table} ${alias} ${config.joins}
      WHERE ${conditions.join(" AND ")}
      LIMIT 1`,
    values
  );
  return result.rows[0] || null;
}

async function findByName(client, level, name, scope) {
  const config = configFor(level);
  const alias = PREFIXES[level];
  const values = [name];
  const conditions = [
    `${alias}.${config.nameColumn} = $1`,
    ...scopeClause(config, scope, values),
  ];
  const result = await client.query(
    `${selectClause(level, config)}
       FROM ${config.table} ${alias} ${config.joins}
      WHERE ${conditions.join(" AND ")}
      ORDER BY ${alias}.${config.codeColumn}`,
    values
  );
  return result.rows;
}

async function findByNameUnaccented(client, level, name, scope) {
  const config = configFor(level);
  const alias = PREFIXES[level];
  const values = [name];
  const conditions = [
    `f_unaccent(lower(${alias}.${config.nameColumn})) = f_unaccent(lower($1))`,
    ...scopeClause(config, scope, values),
  ];
  const result = await client.query(
    `${selectClause(level, config)}
       FROM ${config.table} ${alias} ${config.joins}
      WHERE ${conditions.join(" AND ")}
      ORDER BY ${alias}.${config.codeColumn}`,
    values
  );
  return result.rows;
}

/**
 * Resolves one area of the given level.
 *
 * @param {"region"|"commune"|"fokontany"} level
 * @param {string} value Code (preferred) or name.
 * @param {object} [options]
 * @param {import("pg").Pool|import("pg").PoolClient} [options.client]
 * @param {string} [options.regionCode] Restrict to a region.
 * @param {string} [options.communeCode] Restrict to a commune (fokontany only).
 * @returns {Promise<{level: string, code: string, name: string, bbox: object}|null>}
 */
export async function resolveAdminArea(level, value, { client = pool, ...scope } = {}) {
  const input = typeof value === "string" ? value.trim() : "";
  if (!input) return null;

  const byCode = await findByCode(client, level, input.toUpperCase(), scope);
  if (byCode) return toArea(level, byCode);

  const exact = await findByName(client, level, input, scope);
  const rows = exact.length > 0 ? exact : await findByNameUnaccented(client, level, input, scope);
  const label = LABELS[level];

  if (rows.length === 0) {
    throw new AdminAreaError(
      `${label.article} ${label.one} ne correspond à « ${input} » (code ou nom).`,
      { param: level }
    );
  }

  if (rows.length > 1) {
    throw new AdminAreaError(
      `« ${input} » désigne plusieurs ${label.many}, précisez un code.`,
      { param: level, candidates: rows.map((row) => ({ code: row.code, name: row.name })) }
    );
  }

  return toArea(level, rows[0]);
}

/**
 * Lists the administrative areas of one level, optionally scoped to a parent
 * area. Used by the filter dropdowns, so only the code and the name are read.
 *
 * @param {"region"|"commune"|"fokontany"} level
 * @param {object} [options]
 * @param {import("pg").Pool|import("pg").PoolClient} [options.client]
 * @param {string} [options.regionCode] Restrict to a region.
 * @param {string} [options.communeCode] Restrict to a commune (fokontany only).
 * @returns {Promise<Array<{code: string, name: string}>>}
 */
export async function listAdminAreas(
  level,
  { client = pool, regionCode, communeCode } = {}
) {
  const config = configFor(level);
  const alias = PREFIXES[level];
  const values = [];
  const conditions = [];

  for (const item of config.scopes) {
    const value = item.key === "regionCode" ? regionCode : communeCode;
    if (!value) continue;

    values.push(value);
    conditions.push(`${item.column} = $${values.length}`);
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(" AND ")}` : "";
  const result = await client.query(
    `SELECT ${alias}.${config.codeColumn} AS code,
            ${alias}.${config.nameColumn} AS name
       FROM ${config.table} ${alias} ${config.joins}${where}
      ORDER BY f_unaccent(lower(${alias}.${config.nameColumn})), ${alias}.${config.codeColumn}`,
    values
  );

  return result.rows;
}

export const resolveRegion = (value, options) =>
  resolveAdminArea("region", value, options);

export const resolveCommune = (value, options) =>
  resolveAdminArea("commune", value, options);

export const resolveFokontany = (value, options) =>
  resolveAdminArea("fokontany", value, options);

/**
 * Keeps only the points strictly inside an area, using an exact PostGIS test.
 *
 * The Nominatim `viewbox`/`bounded` parameters are a pre-filter based on the
 * area's bounding box: a margin of error remains, so the authoritative test is
 * `ST_Contains` on the real geometry. Point order is preserved.
 *
 * @param {{level: string, code: string}} area
 * @param {Array<{lat: number|null, lon: number|null}>} points
 * @returns {Promise<Array<object>>}
 */
export async function filterPointsInsideArea(area, points, { client = pool } = {}) {
  const located = points.filter(
    (point) => Number.isFinite(point.lat) && Number.isFinite(point.lon)
  );
  if (!area || located.length === 0) return [];

  const geomColumn = GEOM_COLUMN[area.level];
  const codeColumn = CODE_COLUMN[area.level];
  const result = await client.query(
    `SELECT p.idx
       FROM unnest($1::int[], $2::float8[], $3::float8[]) AS p(idx, lon, lat)
       JOIN ${area.level} a
         ON ST_Contains(a.${geomColumn}, ST_SetSRID(ST_Point(p.lon, p.lat), 4326))
      WHERE a.${codeColumn} = $4
      ORDER BY p.idx`,
    [located.map((_, index) => index), located.map((point) => point.lon), located.map((point) => point.lat), area.code]
  );

  return result.rows.map((row) => located[row.idx]);
}
