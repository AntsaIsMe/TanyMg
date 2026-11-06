#!/usr/bin/env node
/**
 * Remplace `compte.email_compte` par `compte.telephone_compte` sur une base
 * existante, sans perte de données.
 * Idempotent : une seconde exécution ne change plus rien.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");

const PHONE_PATTERN = "^0[0-9]{9}$";

// Numéros des comptes de démonstration, identifiés par leur ancien e-mail.
const DEMO_PHONES = new Map([
  ["vendeur.test@tany.mg", "0344980505"],
  ["acheteur.test@tany.mg", "0344980506"],
  ["admin.test@tany.mg", "0344980507"],
  ["geometre.test@tany.mg", "0344980508"],
]);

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

async function columnExists(client, column) {
  const res = await client.query(
    `SELECT 1
       FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'compte'
        AND column_name = $1`,
    [column]
  );

  return res.rowCount > 0;
}

async function main() {
  dotenv.config({ path: path.join(backendRoot, ".env") });
  const client = new pg.Client(clientConfig());
  await client.connect();

  try {
    await client.query("BEGIN");

    const hasEmail = await columnExists(client, "email_compte");
    const hasPhone = await columnExists(client, "telephone_compte");

    if (hasEmail && !hasPhone) {
      await client.query(
        "ALTER TABLE compte RENAME COLUMN email_compte TO telephone_compte"
      );
    } else if (!hasPhone) {
      throw new Error("colonne compte.email_compte introuvable : base inattendue");
    }

    for (const [email, phone] of DEMO_PHONES) {
      await client.query(
        `UPDATE compte
            SET telephone_compte = $1
          WHERE lower(telephone_compte) = lower($2)`,
        [phone, email]
      );
    }

    const invalid = await client.query(
      `SELECT numero_compte, telephone_compte
         FROM compte
        WHERE telephone_compte !~ $1
        ORDER BY numero_compte`,
      [PHONE_PATTERN]
    );

    if (invalid.rowCount > 0) {
      const listing = invalid.rows
        .map((row) => `#${row.numero_compte} (${row.telephone_compte})`)
        .join(", ");
      throw new Error(
        `numéros de téléphone invalides, migration annulée : ${listing}`
      );
    }

    await client.query(
      "ALTER TABLE compte ALTER COLUMN telephone_compte TYPE VARCHAR(20)"
    );

    const constraint = await client.query(
      "SELECT 1 FROM pg_constraint WHERE conname = 'compte_telephone_format'"
    );
    if (constraint.rowCount === 0) {
      await client.query(
        `ALTER TABLE compte
           ADD CONSTRAINT compte_telephone_format
           CHECK (telephone_compte ~ '${PHONE_PATTERN}')`
      );
    }

    await client.query("COMMIT");
    console.log(
      `migration telephone appliquee (${DEMO_PHONES.size} comptes de demonstration)`
    );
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
