#!/usr/bin/env node
/**
 * Applique ou annule la migration du lot 1 (demandes).
 *
 * Usage :
 *   node scripts/migrate-lot1.js
 *   node scripts/migrate-lot1.js --down
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";
import { applySqlFile } from "./lib/sql.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");
const migrationsRoot = path.resolve(backendRoot, "..", "migrations");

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
  const down = process.argv.includes("--down");
  const file = down ? "001_down.sql" : "001_lot1_demandes.sql";

  dotenv.config({ path: path.join(backendRoot, ".env") });

  const client = new pg.Client(clientConfig());
  await client.connect();

  try {
    const count = await applySqlFile(client, path.join(migrationsRoot, file));
    console.log(`${down ? "down" : "up"} lot 1 applique (${count} instruction(s))`);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
