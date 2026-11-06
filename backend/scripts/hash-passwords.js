#!/usr/bin/env node
/**
 * Hydrate les mots de passe de la table `compte`.
 *
 * Comportement par defaut (idempotent) : toute valeur encore en clair dans
 * `password_compte` est remplacee par son hash bcrypt. Les valeurs deja
 * hashees (`$2a$`, `$2b$`, `$2y$`) sont laissees intactes.
 *
 * Options :
 *   --reset              Reinitialise tous les comptes au mot de passe cible,
 *                        meme si la valeur est deja un hash.
 *   --password=<valeur>  Mot de passe cible de `--reset` (defaut : test1234).
 *   --dry-run            Affiche les changements sans ecrire en base.
 *
 * Usage :
 *   npm run passwords:hash
 *   npm run passwords:hash -- --reset
 */
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pg from "pg";
import bcrypt from "bcrypt";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");

const DEFAULT_PASSWORD = "test1234";
const BCRYPT_COST = 10;
const BCRYPT_PATTERN = /^\$2[aby]\$\d{2}\$/;

function readOptions(argv) {
  const reset = argv.includes("--reset");
  const dryRun = argv.includes("--dry-run");
  const passwordArg = argv.find((arg) => arg.startsWith("--password="));
  const password = passwordArg ? passwordArg.slice("--password=".length) : DEFAULT_PASSWORD;

  if (reset && password.length === 0) {
    throw new Error("--password= doit recevoir une valeur non vide.");
  }

  return { reset, dryRun, password };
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

/**
 * Compare le hash stocke au mot de passe cible pour ne reecrire que si besoin.
 */
async function needsReset(hash, password) {
  if (!BCRYPT_PATTERN.test(hash)) {
    return true;
  }

  return !(await bcrypt.compare(password, hash));
}

export async function hashPasswords(client, { reset = false, dryRun = false, password = DEFAULT_PASSWORD } = {}) {
  const { rows } = await client.query(
    "SELECT numero_compte, telephone_compte, password_compte FROM compte ORDER BY numero_compte"
  );

  let updated = 0;
  let untouched = 0;

  for (const row of rows) {
    const stored = String(row.password_compte ?? "");
    const plaintext = !BCRYPT_PATTERN.test(stored);
    const mustWrite = reset ? await needsReset(stored, password) : plaintext;

    if (!mustWrite) {
      untouched += 1;
      continue;
    }

    const hash = plaintext && !reset ? await bcrypt.hash(stored, BCRYPT_COST) : await bcrypt.hash(password, BCRYPT_COST);

    if (!dryRun) {
      await client.query(
        "UPDATE compte SET password_compte = $1 WHERE numero_compte = $2",
        [hash, row.numero_compte]
      );
    }

    console.log(
      `${dryRun ? "[dry-run] " : ""}compte ${row.numero_compte} (${row.telephone_compte}) : ` +
        (plaintext ? "clair -> bcrypt" : "hash remplace")
    );
    updated += 1;
  }

  return { total: rows.length, updated, untouched };
}

async function main() {
  const options = readOptions(process.argv.slice(2));

  dotenv.config({ path: path.join(backendRoot, ".env") });

  const client = new pg.Client(clientConfig());
  await client.connect();

  try {
    await client.query("BEGIN");
    const summary = await hashPasswords(client, options);
    if (options.dryRun) {
      await client.query("ROLLBACK");
    } else {
      await client.query("COMMIT");
    }

    console.log(
      `mots de passe traites : ${summary.total} compte(s), ${summary.updated} modifie(s), ` +
        `${summary.untouched} deja a jour`
    );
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
