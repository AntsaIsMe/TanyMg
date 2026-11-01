/**
 * Database initialization script for PostgreSQL with PostGIS.
 */
import pg from "pg";
import fs from "fs";
import path from "path";
import bcrypt from "bcrypt";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { seedAdmin } from "./seed-admin.js";

const { Client } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");
dotenv.config({ path: path.join(backendRoot, ".env") });
const dbRoot = path.resolve(backendRoot, "..", "db");

const getConfig = () => ({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || undefined,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432
});

const dbName = process.env.DB_NAME || "tany_mg";

async function createDatabaseIfMissing() {
  const client = new Client({ ...getConfig(), database: "postgres" });
  try {
    await client.connect();
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);
    if (res.rowCount === 0) {
      await client.query(`CREATE DATABASE "${dbName}"`);
    }
  } finally {
    await client.end();
  }
}

async function initSchemaAndData() {
  const client = new Client({ ...getConfig(), database: dbName });
  try {
    await client.connect();
    await client.query("BEGIN");

    const schemaPath = path.join(dbRoot, "schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await client.query(schemaSql);

    await seedAdmin(client);

    const passwordHash = await bcrypt.hash("test1234", 10);
    await client.query(
      `INSERT INTO compte (nom_compte, email_compte, password_compte, role_compte)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email_compte) DO NOTHING`,
      ["Vendeur Test", "vendeur.test@tany.mg", passwordHash, "vendeur"]
    );

    let compteRes = await client.query("SELECT numero_compte FROM compte WHERE email_compte = $1", ["vendeur.test@tany.mg"]);
    if (compteRes.rowCount === 0) {
      compteRes = await client.query("SELECT numero_compte FROM compte ORDER BY numero_compte ASC LIMIT 1");
    }
    if (compteRes.rowCount === 0) {
      throw new Error("no compte available for test data");
    }
    const numeroCompte = compteRes.rows[0].numero_compte;

    await client.query(
      `INSERT INTO environnement (nom_environnement, categorie_environnement, type_environnement, niveau_environnement)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (nom_environnement) DO NOTHING`,
      ["Route principale", "reseau", "route", "faible"]
    );

    let envRes = await client.query("SELECT numero_environnement FROM environnement WHERE nom_environnement = $1", ["Route principale"]);
    if (envRes.rowCount === 0) {
      envRes = await client.query("SELECT numero_environnement FROM environnement ORDER BY numero_environnement ASC LIMIT 1");
    }
    if (envRes.rowCount === 0) {
      throw new Error("no environnement available for test data");
    }
    const numeroEnvironnement = envRes.rows[0].numero_environnement;

    const geoJson = {
      type: "MultiPolygon",
      coordinates: [
        [
          [
            [156.819053051956644, -46.798503926446053],
            [156.818426517139102, -46.798284451350135],
            [156.818099515685077, -46.797521191583741],
            [156.819235488426358, -46.797592509282531],
            [156.819790523028189, -46.798173082800361],
            [156.819053051956644, -46.798503926446053]
          ]
        ]
      ]
    };

    await client.query(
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
       ON CONFLICT (numero_parcelle) DO NOTHING`,
      [
        "PARC-TEST-001",
        JSON.stringify(geoJson),
        1500.00,
        25000000.00,
        "titre",
        "TIT-001",
        "gnss",
        5,
        "2026-01-01",
        false,
        85,
        "disponible",
        numeroCompte
      ]
    );

    await client.query(
      `INSERT INTO fournir (numero_parcelle, numero_environnement, distance_fournir)
       VALUES ($1, $2, $3)
       ON CONFLICT (numero_parcelle, numero_environnement) DO NOTHING`,
      ["PARC-TEST-001", numeroEnvironnement, 15.50]
    );

    // Second parcelle, located in Ivandry (Analamanga, MG11) so that the
    // administrative filters of GET /api/parcelle have data to match.
    await client.query(
      `INSERT INTO environnement (nom_environnement, categorie_environnement, type_environnement, niveau_environnement)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (nom_environnement) DO NOTHING`,
      ["Réseau électrique", "reseau", "electricite", "moyen"]
    );

    const envElecRes = await client.query(
      "SELECT numero_environnement FROM environnement WHERE nom_environnement = $1",
      ["Réseau électrique"]
    );
    const numeroEnvElec = envElecRes.rows[0].numero_environnement;

    const geoJsonAnalamanga = {
      type: "MultiPolygon",
      coordinates: [
        [
          [
            [47.524, -18.876],
            [47.526, -18.876],
            [47.526, -18.874],
            [47.524, -18.874],
            [47.524, -18.876]
          ]
        ]
      ]
    };

    await client.query(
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
       ON CONFLICT (numero_parcelle) DO NOTHING`,
      [
        "PARC-TEST-002",
        JSON.stringify(geoJsonAnalamanga),
        2400.00,
        42000000.00,
        "non_titre",
        null,
        "digitalisation",
        15,
        "2026-02-15",
        false,
        62,
        "reserve",
        numeroCompte
      ]
    );

    await client.query(
      `INSERT INTO fournir (numero_parcelle, numero_environnement, distance_fournir)
       VALUES ($1, $2, $3), ($1, $4, $5)
       ON CONFLICT (numero_parcelle, numero_environnement) DO NOTHING`,
      ["PARC-TEST-002", numeroEnvironnement, 300.00, numeroEnvElec, 120.00]
    );

    await client.query("COMMIT");
    console.log("done");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

createDatabaseIfMissing()
  .then(() => initSchemaAndData())
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
