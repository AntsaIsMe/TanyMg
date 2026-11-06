#!/usr/bin/env node
/**
 * Imports the Imeritsiatosika terrain extract
 * (`db/terrain-imertsiatosika.geojson`) as parcelles owned by the demo vendeur
 * account. Idempotent: parcelles are keyed `PARC-IMERI-001`… and
 * `ON CONFLICT DO NOTHING`, so re-running never overwrites edited rows.
 *
 * The source only carries a declared area (m²) and a price (Ariary), so the
 * legal and survey fields fall back to the most conservative values.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");
const dbRoot = path.resolve(backendRoot, "..", "db");

const GEOJSON_PATH = path.join(dbRoot, "terrain-imertsiatosika.geojson");
const OWNER_TELEPHONE = "0344980505";
const NUMERO_PREFIX = "PARC-IMERI-";
const STATUT_JURIDIQUE = "non_titre";
const METHODE_LEVE = "digitalisation";
const CODE_STATUT = "disponible";

async function ownerId(client) {
  const res = await client.query(
    "SELECT numero_compte FROM compte WHERE telephone_compte = $1",
    [OWNER_TELEPHONE]
  );
  if (res.rowCount === 0) {
    throw new Error(
      `compte introuvable: ${OWNER_TELEPHONE} (lancer d'abord npm run seed:demo)`
    );
  }
  return res.rows[0].numero_compte;
}

/**
 * Seeds the Imeritsiatosika parcelles. Runs inside the caller's transaction.
 */
export async function seedImertsiatosika(client, { log = console.log } = {}) {
  const collection = JSON.parse(fs.readFileSync(GEOJSON_PATH, "utf8"));
  const numeroCompte = await ownerId(client);
  let inserted = 0;

  for (const [index, feature] of collection.features.entries()) {
    const numero = `${NUMERO_PREFIX}${String(index + 1).padStart(3, "0")}`;
    const { Superficie, Prix } = feature.properties;

    const res = await client.query(
      `INSERT INTO parcelle (
         numero_parcelle, geom_parcelle, superficie_declaree_parcelle, prix_parcelle,
         statut_juridique_parcelle, methode_leve_parcelle, code_statut, numero_compte
       ) VALUES (
         $1, ST_SetSRID(ST_GeomFromGeoJSON($2), 4326), $3, $4,
         $5, $6, $7, $8
       )
       ON CONFLICT (numero_parcelle) DO NOTHING`,
      [
        numero,
        JSON.stringify(feature.geometry),
        Superficie,
        Prix,
        STATUT_JURIDIQUE,
        METHODE_LEVE,
        CODE_STATUT,
        numeroCompte,
      ]
    );
    inserted += res.rowCount;
  }

  log(
    `imertsiatosika seeded: ${collection.features.length} parcelle(s) ` +
      `(${inserted} nouvelle(s))`
  );

  return {
    parcelles: collection.features.length,
    inserees: inserted,
  };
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
    await seedImertsiatosika(client);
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
