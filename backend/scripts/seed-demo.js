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
  { nom: "Vendeur Test", telephone: "0344980505", role: "vendeur" },
  { nom: "Acheteur Test", telephone: "0344980506", role: "acheteur" },
  { nom: "Admin Test", telephone: "0344980507", role: "admin" },
  { nom: "Géomètre Test", telephone: "0344980508", role: "geometre" },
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
    ownerTelephone: "0344980505",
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
  // Vontovorona demo parcelles: one per statut, covering the three legal
  // statuses and the three survey methods. Their geometry is generated as
  // metric squares (EPSG:29702) so that the computed areas are exactly
  // 1, 10 and 20 km².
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

/**
 * Returns the `numero_compte` of the demo vendeur account, creating it first.
 */
async function seedAccounts(client) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const ids = new Map();

  for (const account of ACCOUNTS) {
    await client.query(
      `INSERT INTO compte (nom_compte, telephone_compte, password_compte, role_compte)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (telephone_compte) DO UPDATE SET password_compte = EXCLUDED.password_compte`,
      [account.nom, account.telephone, passwordHash, account.role]
    );
    const res = await client.query(
      "SELECT numero_compte FROM compte WHERE telephone_compte = $1",
      [account.telephone]
    );
    if (res.rowCount === 0) {
      throw new Error(`compte introuvable après insertion: ${account.telephone}`);
    }
    ids.set(account.telephone, res.rows[0].numero_compte);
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

/**
 * Lays the generated parcelles out in a north-to-south column just north-east of
 * Vontovorona (metric EPSG:29702), so all of them stay within Analamanga (MG11)
 * despite the nearby Itasy (MG13) boundary. Returns a Map keyed by parcelle number.
 */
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
    // Anchor the west edge on the village meridian to avoid crossing into MG13.
    layout.set(parcelle.numero, { x: center.x, y: cursorY, side });
    cursorY += side + VONTOVORONA_GAP_M;
  }
  return layout;
}

/**
 * Returns the GeoJSON of a demo parcelle: either the hard-coded geometry, or a
 * metric square generated around Vontovorona.
 */
async function geometryFor(client, parcelle, layout) {
  if (parcelle.geoJson) return parcelle.geoJson;

  const box = layout.get(parcelle.numero);
  if (!box) {
    throw new Error(`géométrie absente pour ${parcelle.numero}`);
  }
  const res = await client.query(
    `SELECT ST_AsGeoJSON(
              ST_Multi(ST_Transform(ST_MakeEnvelope($1, $2, $3, $4, 29702), 4326))
            ) AS geom`,
    [box.x, box.y, box.x + box.side, box.y + box.side]
  );
  return JSON.parse(res.rows[0].geom);
}

async function seedParcelles(client, compteIds, environnementIds) {
  const layout = await buildVontovoronaLayout(client);
  let inserted = 0;

  for (const parcelle of PARCELLES) {
    const numeroCompte = compteIds.get(parcelle.ownerTelephone);
    if (!numeroCompte) {
      throw new Error(
        `compte inconnu pour ${parcelle.numero}: ${parcelle.ownerTelephone}`
      );
    }
    const geoJson = await geometryFor(client, parcelle, layout);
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
        JSON.stringify(geoJson),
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
