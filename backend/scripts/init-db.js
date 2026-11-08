/**
 * Database initialization script for PostgreSQL with PostGIS.
 */
import pg from "pg";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { seedAdmin } from "./seed-admin.js";
import { seedDemo } from "./seed-demo.js";
import { applySqlFile } from "./lib/sql.js";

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
    await applySqlFile(client, path.join(dbRoot, "vente.sql"));
    await seedDemo(client);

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
