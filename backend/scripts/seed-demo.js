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
const DEMO_PASSWORD = "password";

// Reference point of the Vontovorona test parcelles: village of Vontovorona,
// commune Alakamisy Fenoarivo (MG11117312), fokontany Antanety II
// (MG11117312005), region Analamanga (MG11).
const VONTOVORONA = { lat: -18.9834508, lon: 47.4221309 };
// Gap between the Vontovorona parcelles, in metres (also the north offset from
// the village centre).
const VONTOVORONA_GAP_M = 500;

const ACCOUNTS = [
  { nom: "Vendeur Test", telephone: "0344980505", role: "USER", adresse: "Rue 1, Tana", verifie: true },
  { nom: "Acheteur Test", telephone: "0344980506", role: "USER", adresse: "Rue 2, Tana", verifie: true },
  { nom: "Admin Test", telephone: "0344980507", role: "ADMIN", adresse: "Rue 3, Tana", verifie: true },
  { nom: "Géomètre Test", telephone: "0344980508", role: "GEOM", adresse: "Rue 4, Tana", verifie: false },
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
  {
    nom: "Point d'eau",
    categorie: "reseau",
    type: "eau",
    niveau: "faible",
  },
  {
    nom: "Zone inondable",
    categorie: "risque",
    type: "inondation",
    niveau: "eleve",
  },
  {
    nom: "Zone d'érosion",
    categorie: "risque",
    type: "erosion",
    niveau: "moyen",
  },
];

const PARCELLES = [
  {
    numero: "PARC-TEST-001",
    ownerTelephone: "0344980505",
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
    ownerTelephone: "0344980505",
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
  {
    // Reference parcelle for the automatic overlap check: the `Empietement`
    // layer of `db/test empietement.rar` intersects this lot8_2 geometry.
    numero: "PARC-EMP-REF",
    ownerTelephone: "0344980505",
    geoJson: {
      type: "MultiPolygon",
      coordinates: [
        [
          [
            [47.549201213051226, -19.014949860888596],
            [47.549322360424576, -19.014736477883449],
            [47.549534432171157, -19.0148316511441],
            [47.54941157465398, -19.015041958745702],
            [47.549201213051226, -19.014949860888596],
          ],
        ],
      ],
    },
    superficieDeclaree: 655,
    prix: 65500000,
    statutJuridique: "titre",
    referenceTitre: "TIT-EMP-REF",
    methodeLeve: "digitalisation",
    precisionCm: 10,
    dateLeve: "2026-04-01",
    litige: false,
    scoreSecurite: 80,
    statut: "reserve",
    fournir: [{ environnement: "Route principale", distance: 250 }],
  },
  {
    numero: "PARC-VONTO-001",
    ownerTelephone: "0344980506",
    areaKm2: 1,
    superficieDeclaree: 1000000,
    prix: 5000000000,
    statutJuridique: "certificat_foncier",
    referenceTitre: "TIT-VONTO-001",
    methodeLeve: "plan_existant",
    precisionCm: 20,
    dateLeve: "2026-03-05",
    litige: true,
    scoreSecurite: 0,
    statut: "vendu",
    fournir: [
      { environnement: "Route principale", distance: 50 },
      { environnement: "Point d'eau", distance: 400 },
      { environnement: "Réseau électrique", distance: 1200 },
      { environnement: "Zone inondable", distance: 300 },
      { environnement: "Zone d'érosion", distance: 800 },
    ],
  },
  {
    numero: "PARC-VONTO-002",
    ownerTelephone: "0344980505",
    areaKm2: 10,
    superficieDeclaree: 10000000,
    prix: 25000000000,
    statutJuridique: "titre",
    referenceTitre: null,
    methodeLeve: "gnss",
    precisionCm: 5,
    dateLeve: "2026-03-10",
    litige: false,
    scoreSecurite: 100,
    statut: "disponible",
    fournir: [
      { environnement: "Route principale", distance: 900 },
      { environnement: "Point d'eau", distance: 1500 },
      { environnement: "Réseau électrique", distance: 2500 },
      { environnement: "Zone d'érosion", distance: 400 },
    ],
  },
  {
    numero: "PARC-VONTO-003",
    ownerTelephone: "0344980505",
    areaKm2: 20,
    superficieDeclaree: 20000000,
    prix: 40000000000,
    statutJuridique: "non_titre",
    referenceTitre: null,
    methodeLeve: "digitalisation",
    precisionCm: 30,
    dateLeve: "2026-03-15",
    litige: false,
    scoreSecurite: 68,
    statut: "reserve",
    fournir: [
      { environnement: "Route principale", distance: 1500 },
      { environnement: "Point d'eau", distance: 3000 },
      { environnement: "Réseau électrique", distance: 5000 },
      { environnement: "Zone inondable", distance: 700 },
    ],
  },
];

async function seedAccounts(client) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const ids = new Map();

  for (const account of ACCOUNTS) {
    const existing = await client.query(
      `SELECT numero_compte
         FROM compte
        WHERE telephone_compte = $1
        ORDER BY created_at_compte
        LIMIT 1`,
      [account.telephone]
    );

    if (existing.rowCount > 0) {
      const numeroCompte = existing.rows[0].numero_compte;
      await client.query(
        `UPDATE compte
            SET nom_compte = $1,
                password_compte = $2,
                code_role = $3,
                adresse = $4,
                verifie = $5
          WHERE numero_compte = $6`,
        [
          account.nom,
          passwordHash,
          account.role,
          account.adresse,
          account.verifie,
          numeroCompte,
        ]
      );
      ids.set(account.telephone, numeroCompte);
      continue;
    }

    const inserted = await client.query(
      `INSERT INTO compte (nom_compte, telephone_compte, password_compte, code_role, adresse, verifie)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING numero_compte`,
      [account.nom, account.telephone, passwordHash, account.role, account.adresse, account.verifie]
    );
    ids.set(account.telephone, inserted.rows[0].numero_compte);
  }
  return ids;
}

async function seedEnvironnements(client) {
  const ids = new Map();
  for (const env of ENVIRONNEMENTS) {
    await client.query(
      `INSERT INTO environnement (nom_environnement, categorie_environnement, type_environnement, niveau_environnement)
       VALUES ($1, $2, $3, $4) ON CONFLICT (nom_environnement) DO NOTHING`,
      [env.nom, env.categorie, env.type, env.niveau]
    );
    const res = await client.query("SELECT numero_environnement FROM environnement WHERE nom_environnement = $1", [env.nom]);
    ids.set(env.nom, res.rows[0].numero_environnement);
  }
  return ids;
}

async function buildVontovoronaLayout(client) {
  const res = await client.query(
    `SELECT ST_X(ST_Transform(ST_SetSRID(ST_Point($1, $2), 4326), 29702)) AS x,
            ST_Y(ST_Transform(ST_SetSRID(ST_Point($1, $2), 4326), 29702)) AS y`,
    [VONTOVORONA.lon, VONTOVORONA.lat]
  );
  const center = { x: Number(res.rows[0].x), y: Number(res.rows[0].y) };
  const layout = new Map();
  let cursorY = center.y + VONTOVORONA_GAP_M;
  for (const parcelle of PARCELLES) {
    if (!parcelle.areaKm2) continue;
    const side = Math.sqrt(parcelle.areaKm2) * 1000;
    layout.set(parcelle.numero, { x: center.x, y: cursorY, side });
    cursorY += side + VONTOVORONA_GAP_M;
  }
  return layout;
}

async function geometryFor(client, parcelle, layout) {
  if (parcelle.geoJson) return parcelle.geoJson;
  const box = layout.get(parcelle.numero);
  const res = await client.query(
    `SELECT ST_AsGeoJSON(ST_Multi(ST_Transform(ST_MakeEnvelope($1, $2, $3, $4, 29702), 4326))) AS geom`,
    [box.x, box.y, box.x + box.side, box.y + box.side]
  );
  return JSON.parse(res.rows[0].geom);
}

async function seedParcelles(client, compteIds, environnementIds) {
  const layout = await buildVontovoronaLayout(client);
  let inserted = 0;
  for (const parcelle of PARCELLES) {
    const numeroCompte = compteIds.get(parcelle.ownerTelephone);
    const geoJson = await geometryFor(client, parcelle, layout);
    const res = await client.query(
      `INSERT INTO parcelle (
         numero_parcelle, geom_parcelle, superficie_declaree_parcelle, prix_parcelle,
         statut_juridique_parcelle, reference_titre_parcelle, methode_leve_parcelle,
         precision_cm_parcelle, date_leve_parcelle, litige_parcelle, score_securite_parcelle,
         code_statut, numero_compte
       ) VALUES ($1, ST_SetSRID(ST_GeomFromGeoJSON($2), 4326), $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT (numero_parcelle) DO NOTHING`,
      [
        parcelle.numero, JSON.stringify(geoJson), parcelle.superficieDeclaree, parcelle.prix,
        parcelle.statutJuridique, parcelle.referenceTitre, parcelle.methodeLeve,
        parcelle.precisionCm, parcelle.dateLeve, parcelle.litige, parcelle.scoreSecurite,
        parcelle.statut, numeroCompte,
      ]
    );
    inserted += res.rowCount;
    for (const lien of parcelle.fournir) {
      await client.query(
        `INSERT INTO fournir (numero_parcelle, numero_environnement, distance_fournir)
         VALUES ($1, $2, $3) ON CONFLICT (numero_parcelle, numero_environnement) DO NOTHING`,
        [parcelle.numero, environnementIds.get(lien.environnement), lien.distance]
      );
    }
  }
  return inserted;
}

async function seedVentes(client) {
  const result = await client.query(
    `INSERT INTO vente (numero_parcelle, numero_compte, code_statut_vente)
     SELECT p.numero_parcelle, p.numero_compte, 'approuvee'
       FROM parcelle p
      WHERE p.code_statut = 'disponible'
     ON CONFLICT DO NOTHING
     RETURNING numero_vente`
  );
  return result.rowCount;
}

export async function seedDemo(client, { log = console.log } = {}) {
  const compteIds = await seedAccounts(client);
  const environnementIds = await seedEnvironnements(client);
  const parcelles = await seedParcelles(client, compteIds, environnementIds);
  const ventes = await seedVentes(client);
  const liens = PARCELLES.reduce((total, p) => total + p.fournir.length, 0);
  log(`demo seeded: ${ACCOUNTS.length} compte(s), ${ENVIRONNEMENTS.length} env(s), ${PARCELLES.length} parcelle(s) (${parcelles} nouv), ${ventes} vente(s) publiee(s), ${liens} lien fournir`);
  return { comptes: ACCOUNTS.length, environnements: ENVIRONNEMENTS.length, parcelles: PARCELLES.length, ventes, liens };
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

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
