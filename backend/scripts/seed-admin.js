#!/usr/bin/env node
/**
 * Seeds the administrative boundaries used by geocoding and parcelle filters.
 *
 * Dataset (versioned): db/admin/analamanga-itasy.geojson.gz
 * Rebuild it from the raw OCHA files with `npm run build:admin`.
 *
 * The schema is applied first (idempotent), then rows are upserted so the
 * script can be re-run safely: `npm run seed:admin`.
 */
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pg from "pg";
import { applySqlFile } from "./lib/sql.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(backendRoot, "..");

const DATASET_PATH = path.join(repoRoot, "db", "admin", "analamanga-itasy.geojson.gz");
const SCHEMA_PATH = path.join(repoRoot, "db", "admin_schema.sql");

const GEOM = (column) =>
  `ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(${column}), 4326)), 3))`;

function readDataset(datasetPath = DATASET_PATH) {
  if (!fs.existsSync(datasetPath)) {
    throw new Error(
      `Jeu de données introuvable: ${datasetPath}\n` +
        "Générez-le avec `npm run build:admin` (nécessite db/mdg_admin_boundaries.geojson/)."
    );
  }
  return JSON.parse(zlib.gunzipSync(fs.readFileSync(datasetPath)).toString("utf8"));
}

async function upsert(client, sql, values) {
  try {
    await client.query(sql, values);
  } catch (error) {
    throw new Error(`échec de l'insertion (${values[0]}): ${error.message}`);
  }
}

/**
 * Applies db/admin_schema.sql then upserts regions, communes and fokontany.
 * Runs inside the caller's transaction.
 */
export async function seedAdmin(client, { datasetPath, schemaPath, log = console.log } = {}) {
  await applySqlFile(client, schemaPath || SCHEMA_PATH);
  const dataset = readDataset(datasetPath);
  const features = dataset.features || [];

  const regions = features.filter((f) => f.properties.level === "region");
  const communes = features.filter((f) => f.properties.level === "commune");
  const fokontany = features.filter((f) => f.properties.level === "fokontany");

  for (const feature of regions) {
    const p = feature.properties;
    await upsert(
      client,
      `INSERT INTO region (code_region, nom_region, geom_region)
       VALUES ($1, $2, ${GEOM("$3")})
       ON CONFLICT (code_region) DO UPDATE
         SET nom_region = EXCLUDED.nom_region, geom_region = EXCLUDED.geom_region`,
      [p.code, p.name, JSON.stringify(feature.geometry)]
    );
  }

  for (const feature of communes) {
    const p = feature.properties;
    await upsert(
      client,
      `INSERT INTO commune (code_commune, nom_commune, code_region, geom_commune)
       VALUES ($1, $2, $3, ${GEOM("$4")})
       ON CONFLICT (code_commune) DO UPDATE
         SET nom_commune = EXCLUDED.nom_commune, code_region = EXCLUDED.code_region,
             geom_commune = EXCLUDED.geom_commune`,
      [p.code, p.name, p.region_code, JSON.stringify(feature.geometry)]
    );
  }

  for (const feature of fokontany) {
    const p = feature.properties;
    await upsert(
      client,
      `INSERT INTO fokontany (code_fokontany, nom_fokontany, code_commune, geom_fokontany)
       VALUES ($1, $2, $3, ${GEOM("$4")})
       ON CONFLICT (code_fokontany) DO UPDATE
         SET nom_fokontany = EXCLUDED.nom_fokontany, code_commune = EXCLUDED.code_commune,
             geom_fokontany = EXCLUDED.geom_fokontany`,
      [p.code, p.name, p.commune_code, JSON.stringify(feature.geometry)]
    );
  }

  log(
    `admin seeded: ${regions.length} régions, ${communes.length} communes, ${fokontany.length} fokontany`
  );
  return { regions: regions.length, communes: communes.length, fokontany: fokontany.length };
}

function clientConfig() {
  return {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || undefined,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
    database: process.env.DB_NAME || "tany_mg",
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  };
}

async function main() {
  dotenv.config({ path: path.join(backendRoot, ".env") });
  const client = new pg.Client(clientConfig());
  await client.connect();
  try {
    await client.query("BEGIN");
    await seedAdmin(client);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
