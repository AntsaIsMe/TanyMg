#!/usr/bin/env node
/**
 * Seeds the demonstration data: accounts, environnements, parcelles and the
 * `fournir` links between them.
 *
 * Runs inside the caller's transaction (`init-db.js`) and can also be applied on
 * an existing database without wiping it: `npm run seed:demo`.
 * Every insert is idempotent (`ON CONFLICT DO NOTHING`), so re-running the
 * script never overwrites rows edited manually.
 */
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pg from "pg";
import bcrypt from "bcrypt";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..");

// Shared password of every demo account (documented in the README).
const DEMO_PASSWORD = "test1234";

const ACCOUNTS = [
  { nom: "Vendeur Test", email: "vendeur.test@tany.mg", role: "vendeur" },
];

const ENVIRONNEMENTS = [
  {
    nom: "Route principale",
    categorie: "reseau",
    type: "route",
    niveau: "faible",
  },
  {
    nom: "Réseau électrique",
    categorie: "reseau",
    type: "electricite",
    niveau: "moyen",
  },
];

const PARCELLES = [
  {
    numero: "PARC-TEST-001",
    // Deliberately outside the seeded administrative areas (Tasman Sea).
    geoJson: {
      type: "MultiPolygon",
      coordinates: [
        [
          [
            [156.819053051956644, -46.798503926446053],
            [156.818426517139102, -46.798284451350135],
            [156.818099515685077, -46.797521191583741],
            [156.819235488426358, -46.797592509282531],
            [156.819790523028189, -46.798173082800361],
            [156.819053051956644, -46.798503926446053],
          ],
        ],
      ],
    },
    superficieDeclaree: 1500,
    prix: 25000000,
    statutJuridique: "titre",
    referenceTitre: "TIT-001",
    methodeLeve: "gnss",
    precisionCm: 5,
    dateLeve: "2026-01-01",
    litige: false,
    scoreSecurite: 85,
    statut: "disponible",
    fournir: [{ environnement: "Route principale", distance: 15.5 }],
  },
  {
    numero: "PARC-TEST-002",
    // Ivandry (Analamanga, MG11) so that the administrative filters have data.
    geoJson: {
      type: "MultiPolygon",
      coordinates: [
        [
          [
            [47.524, -18.876],
            [47.526, -18.876],
            [47.526, -18.874],
            [47.524, -18.874],
            [47.524, -18.876],
          ],
        ],
      ],
    },
    superficieDeclaree: 2400,
    prix: 42000000,
    statutJuridique: "non_titre",
    referenceTitre: null,
    methodeLeve: "digitalisation",
    precisionCm: 15,
    dateLeve: "2026-02-15",
    litige: false,
    scoreSecurite: 62,
    statut: "reserve",
    fournir: [
      { environnement: "Route principale", distance: 300 },
      { environnement: "Réseau électrique", distance: 120 },
    ],
  },
];

/**
 * Returns the `numero_compte` of the demo vendeur account, creating it first.
 */
async function seedAccounts(client) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const ids = new Map();

  for (const account of ACCOUNTS) {
    await client.query(
      `INSERT INTO compte (nom_compte, email_compte, password_compte, role_compte)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email_compte) DO NOTHING`,
      [account.nom, account.email, passwordHash, account.role]
    );
    const res = await client.query(
      "SELECT numero_compte FROM compte WHERE email_compte = $1",
      [account.email]
    );
    if (res.rowCount === 0) {
      throw new Error(`compte introuvable après insertion: ${account.email}`);
    }
    ids.set(account.email, res.rows[0].numero_compte);
  }

  return ids;
}

/**
 * Returns the `numero_environnement` of each demo environnement, by name.
 */
async function seedEnvironnements(client) {
  const ids = new Map();

  for (const environnement of ENVIRONNEMENTS) {
    await client.query(
      `INSERT INTO environnement (nom_environnement, categorie_environnement, type_environnement, niveau_environnement)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (nom_environnement) DO NOTHING`,
      [
        environnement.nom,
        environnement.categorie,
        environnement.type,
        environnement.niveau,
      ]
    );
    const res = await client.query(
      "SELECT numero_environnement FROM environnement WHERE nom_environnement = $1",
      [environnement.nom]
    );
    if (res.rowCount === 0) {
      throw new Error(
        `environnement introuvable après insertion: ${environnement.nom}`
      );
    }
    ids.set(environnement.nom, res.rows[0].numero_environnement);
  }

  return ids;
}

async function seedParcelles(client, compteIds, environnementIds) {
  let inserted = 0;

  for (const parcelle of PARCELLES) {
    const numeroCompte = compteIds.get("vendeur.test@tany.mg");
    const res = await client.query(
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
        parcelle.numero,
        JSON.stringify(parcelle.geoJson),
        parcelle.superficieDeclaree,
        parcelle.prix,
        parcelle.statutJuridique,
        parcelle.referenceTitre,
        parcelle.methodeLeve,
        parcelle.precisionCm,
        parcelle.dateLeve,
        parcelle.litige,
        parcelle.scoreSecurite,
        parcelle.statut,
        numeroCompte,
      ]
    );
    inserted += res.rowCount;

    for (const lien of parcelle.fournir) {
      await client.query(
        `INSERT INTO fournir (numero_parcelle, numero_environnement, distance_fournir)
         VALUES ($1, $2, $3)
         ON CONFLICT (numero_parcelle, numero_environnement) DO NOTHING`,
        [parcelle.numero, environnementIds.get(lien.environnement), lien.distance]
      );
    }
  }

  return inserted;
}

/**
 * Seeds the demo dataset. Runs inside the caller's transaction.
 */
export async function seedDemo(client, { log = console.log } = {}) {
  const compteIds = await seedAccounts(client);
  const environnementIds = await seedEnvironnements(client);
  const parcelles = await seedParcelles(client, compteIds, environnementIds);

  const liens = PARCELLES.reduce(
    (total, parcelle) => total + parcelle.fournir.length,
    0
  );
  log(
    `demo seeded: ${ACCOUNTS.length} compte(s), ${ENVIRONNEMENTS.length} environnement(s), ` +
      `${PARCELLES.length} parcelle(s) (${parcelles} nouvelle(s)), ${liens} lien(s) fournir`
  );

  return {
    comptes: ACCOUNTS.length,
    environnements: ENVIRONNEMENTS.length,
    parcelles: PARCELLES.length,
    liens,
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
    await seedDemo(client);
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
