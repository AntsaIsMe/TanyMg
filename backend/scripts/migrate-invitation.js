#!/usr/bin/env node
/**
 * Applique `db/invitation.sql` sur une base existante, sans perte de données.
 * Idempotent : les objets déjà présents sont ignorés.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";
import { applySqlFile } from "./lib/sql.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");
const dbRoot = path.resolve(backendRoot, "..", "db");

function clientConfig() {
  return process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
      }
    : {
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
    const count = await applySqlFile(client, path.join(dbRoot, "invitation.sql"));
    await client.query("COMMIT");
    console.log(`migration invitation appliquee (${count} instruction(s))`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
