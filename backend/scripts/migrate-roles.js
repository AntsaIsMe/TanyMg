#!/usr/bin/env node
/**
 * Aligne une base existante sur le modèle de `db/schema.sql` :
 * `role.code_role` (PK) et `compte.code_role` (FK), au lieu de
 * `role.id` / `compte.role_id`.
 *
 * Idempotent : si `compte.code_role` existe déjà, le script ne fait rien.
 * Les comptes et les parcelles existants sont conservés.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");

const ROLE_CODES = [
  ["ADMIN", "Administrateur"],
  ["USER", "Utilisateur"],
  ["GEOM", "Géomètre"],
];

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

async function columnExists(client, table, column) {
  const res = await client.query(
    `SELECT 1
       FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name = $1
        AND column_name = $2`,
    [table, column]
  );

  return res.rowCount > 0;
}

async function main() {
  dotenv.config({ path: path.join(backendRoot, ".env") });
  const client = new pg.Client(clientConfig());
  await client.connect();

  try {
    await client.query("BEGIN");

    const hasCompteCodeRole = await columnExists(client, "compte", "code_role");
    const hasCompteRoleId = await columnExists(client, "compte", "role_id");

    if (hasCompteCodeRole) {
      console.log("migration roles deja appliquee (compte.code_role present)");
      await client.query("COMMIT");
      return;
    }

    if (!hasCompteRoleId) {
      throw new Error(
        "ni compte.code_role ni compte.role_id : base inattendue, migration annulee"
      );
    }

    if (!(await columnExists(client, "role", "code_role"))) {
      await client.query("ALTER TABLE role ADD COLUMN code_role VARCHAR(20)");
    }

    await client.query(
      `UPDATE role
          SET code_role = CASE
                WHEN lower(libelle) IN ('administrateur', 'admin') THEN 'ADMIN'
                WHEN lower(libelle) IN ('utilisateur', 'user', 'vendeur', 'acheteur') THEN 'USER'
                WHEN lower(libelle) IN ('geometre', 'géomètre', 'geom') THEN 'GEOM'
              END
        WHERE code_role IS NULL`
    );

    const unmapped = await client.query(
      "SELECT id, libelle FROM role WHERE code_role IS NULL ORDER BY id"
    );
    if (unmapped.rowCount > 0) {
      const listing = unmapped.rows
        .map((row) => `#${row.id} (${row.libelle})`)
        .join(", ");
      throw new Error(`roles inconnus, migration annulee : ${listing}`);
    }

    const duplicates = await client.query(
      `SELECT code_role, count(*) AS total
         FROM role
        GROUP BY code_role
       HAVING count(*) > 1`
    );
    if (duplicates.rowCount > 0) {
      throw new Error(
        `plusieurs roles partagent le meme code_role : ${duplicates.rows
          .map((row) => `${row.code_role} x${row.total}`)
          .join(", ")}`
      );
    }

    await client.query(
      "ALTER TABLE compte ADD COLUMN code_role VARCHAR(20)"
    );
    await client.query(
      `UPDATE compte c
          SET code_role = r.code_role
         FROM role r
        WHERE c.role_id = r.id`
    );

    const orphanAccounts = await client.query(
      "SELECT numero_compte FROM compte WHERE code_role IS NULL ORDER BY numero_compte"
    );
    if (orphanAccounts.rowCount > 0) {
      throw new Error(
        `comptes sans role, migration annulee : ${orphanAccounts.rows
          .map((row) => row.numero_compte)
          .join(", ")}`
      );
    }

    await client.query(
      "ALTER TABLE compte DROP CONSTRAINT IF EXISTS compte_role_id_fkey"
    );
    await client.query("ALTER TABLE compte DROP COLUMN role_id");

    await client.query("ALTER TABLE role DROP CONSTRAINT IF EXISTS role_pkey");
    await client.query("ALTER TABLE role DROP COLUMN id");

    await client.query(
      "ALTER TABLE role ALTER COLUMN code_role SET NOT NULL"
    );
    await client.query(
      "ALTER TABLE role ADD CONSTRAINT role_pkey PRIMARY KEY (code_role)"
    );

    for (const [code, libelle] of ROLE_CODES) {
      await client.query(
        `INSERT INTO role (code_role, libelle)
         VALUES ($1, $2)
         ON CONFLICT (code_role) DO NOTHING`,
        [code, libelle]
      );
    }

    await client.query(
      "ALTER TABLE compte ALTER COLUMN code_role SET NOT NULL"
    );
    await client.query(
      `ALTER TABLE compte
         ADD CONSTRAINT compte_code_role_fkey
         FOREIGN KEY (code_role) REFERENCES role(code_role)`
    );

    await client.query(
      "ALTER TABLE compte DROP CONSTRAINT IF EXISTS compte_telephone_compte_key"
    );
    await client.query(
      `ALTER TABLE compte
         ADD CONSTRAINT unique_telephone_role
         UNIQUE (telephone_compte, code_role)`
    );

    await client.query("COMMIT");
    console.log("migration roles appliquee (compte.code_role + role.code_role)");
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
