#!/usr/bin/env node
/**
 * Smoke test des endpoints TanyMG.
 *
 * Prérequis :
 *   - PostgreSQL/PostGIS démarré et initialisé : `node scripts/init-db.js`
 *   - serveur lancé : `npm run dev`
 *
 * Usage :
 *   npm run smoke
 *   SMOKE_BASE_URL=http://192.168.1.10:3000 SMOKE_NUMERO_COMPTE=1 npm run smoke
 *
 * Par défaut, la cible est `PUBLIC_API_URL` si défini, sinon `http://localhost:$PORT`.
 * `SMOKE_BASE_URL` reste prioritaire pour viser un hôte arbitraire.
 *
 * Le script vérifie la spec OpenAPI, parcourt tous les endpoints en lecture puis
 * exécute un cycle complet créer → lire → modifier → supprimer sur les ressources
 * temporaires (préfixe SMK), avec nettoyage garanti en cas d'échec.
 */
import dotenv from "dotenv";

dotenv.config();

const BASE_URL = (
  process.env.SMOKE_BASE_URL ||
  process.env.PUBLIC_API_URL ||
  `http://localhost:${process.env.PORT || 3000}`
).replace(/\/+$/, "");
const NUMERO_COMPTE = Number(process.env.SMOKE_NUMERO_COMPTE || 1);
const SUFFIX = Date.now().toString(36).slice(-5).toUpperCase();

const IDs = {
  statut: `smk${SUFFIX.toLowerCase()}`,
  environnementNom: `Smoke ${SUFFIX}`,
  parcelle: `SMK-${SUFFIX}`,
};

const GEOM = {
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
};

const created = { statut: null, environnement: null, parcelle: null, fournir: false };
const results = [];

async function call(method, route, body) {
  const res = await fetch(`${BASE_URL}${route}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* réponse non JSON : on garde le texte brut */
  }
  return { status: res.status, body: data };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function expectStatus(res, expected, route) {
  assert(
    res.status === expected,
    `${route} → ${res.status} reçu, ${expected} attendu : ${JSON.stringify(res.body).slice(0, 180)}`
  );
}

function expectBbox(item) {
  const { minLon, minLat, maxLon, maxLat } = item.bbox || {};
  assert(
    [minLon, minLat, maxLon, maxLat].every(Number.isFinite),
    `bbox numérique attendu pour ${item.code}`
  );
  assert(minLon <= maxLon && minLat <= maxLat, `bbox incohérent pour ${item.code}`);
}

function record(name, ok, detail) {
  results.push({ name, ok });
  console.log(`${ok ? "✅" : "❌"} ${name}${detail ? ` — ${detail}` : ""}`);
}

async function check(name, fn) {
  try {
    const detail = await fn();
    record(name, true, detail);
    return true;
  } catch (error) {
    record(name, false, error.message);
    return false;
  }
}

async function waitForServer(attempts = 40) {
  for (let i = 1; i <= attempts; i += 1) {
    try {
      const res = await call("GET", "/");
      if (res.status === 200) return true;
    } catch {
      /* serveur pas encore prêt */
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

function resolveRef(spec, ref) {
  let current = spec;
  for (const key of ref.replace(/^#\//, "").split("/")) {
    current = current?.[key];
  }
  return current;
}

function validateSpec(spec) {
  assert(spec.openapi, "champ `openapi` absent");
  const paths = Object.keys(spec.paths || {});
  assert(paths.length > 0, "aucun chemin documenté");

  const ids = new Set();
  let operations = 0;
  for (const [route, item] of Object.entries(spec.paths)) {
    for (const [method, op] of Object.entries(item)) {
      operations += 1;
      assert(op.operationId, `${method.toUpperCase()} ${route} sans operationId`);
      assert(!ids.has(op.operationId), `operationId dupliqué : ${op.operationId}`);
      ids.add(op.operationId);
      assert(op.responses && Object.keys(op.responses).length > 0, `${method.toUpperCase()} ${route} sans réponse`);
    }
  }

  const refs = new Set([...JSON.stringify(spec).matchAll(/"\$ref":"([^"]+)"/g)].map((m) => m[1]));
  for (const ref of refs) {
    assert(resolveRef(spec, ref), `$ref non résolu : ${ref}`);
  }

  for (const route of [
    "/api/parcelle",
    "/api/environnement",
    "/api/statut",
    "/api/fournir",
    "/api/user",
    "/api/geocode/search",
    "/api/geocode/suggestions",
  ]) {
    assert(spec.paths[route], `route ${route} absente de la spec`);
  }

  const search = spec.paths["/api/geocode/search"]?.get;
  assert(search, "GET /api/geocode/search absent de la spec");
  assert(search.responses["400"], "réponse 400 non documentée pour /api/geocode/search");
  assert(search.responses["429"], "réponse 429 non documentée pour /api/geocode/search");
  assert(search.responses["502"], "réponse 502 non documentée pour /api/geocode/search");
  const searchEnvelope = spec.components.schemas.GeocodeSearchEnvelope;
  assert(searchEnvelope?.properties?.attribution, "attribution absente de GeocodeSearchEnvelope");
  assert(
    spec.components.schemas.GeocodeSuggestion,
    "schéma GeocodeSuggestion absent de la spec"
  );

  return `${paths.length} chemins, ${operations} opérations, ${refs.size} $ref résolus`;
}

async function cleanup() {
  if (created.fournir) {
    await call("DELETE", `/api/fournir/${IDs.parcelle}/${created.environnement}`).catch(() => {});
  }
  if (created.parcelle) {
    await call("DELETE", `/api/parcelle/${IDs.parcelle}`).catch(() => {});
  }
  if (created.environnement) {
    await call("DELETE", `/api/environnement/${created.environnement}`).catch(() => {});
  }
  if (created.statut) {
    await call("DELETE", `/api/statut/${IDs.statut}`).catch(() => {});
  }
}

async function main() {
  console.log(`\nSmoke test TanyMG → ${BASE_URL}\n`);

  const ready = await waitForServer();
  record("Serveur joignable (GET /)", ready, ready ? undefined : `aucune réponse sur ${BASE_URL}, lancez « npm run dev »`);
  if (!ready) {
    console.log("\nAbandon : le serveur ne répond pas.\n");
    process.exit(1);
  }

  await check("Spec OpenAPI valide (GET /api-docs.json)", async () => {
    const res = await call("GET", "/api-docs.json");
    expectStatus(res, 200, "/api-docs.json");
    return validateSpec(res.body);
  });

  const listings = [
    ["/api/parcelle", "Parcelle"],
    ["/api/environnement", "Environnement"],
    ["/api/statut", "Statut"],
    ["/api/fournir", "Fournir"],
    ["/api/user", "Utilisateur"],
  ];

  for (const [route, label] of listings) {
    await check(`GET ${route} (liste ${label})`, async () => {
      const res = await call("GET", route);
      expectStatus(res, 200, route);
      assert(res.body && "message" in res.body && "data" in res.body, "enveloppe { message, data } attendue");
      return Array.isArray(res.body.data) ? `${res.body.data.length} élément(s)` : "stub";
    });
  }

  await check("GET /api/parcelle?orderBy=prix_parcelle&orderDir=desc", async () => {
    const res = await call("GET", "/api/parcelle?orderBy=prix_parcelle&orderDir=desc");
    expectStatus(res, 200, "/api/parcelle?orderBy=prix_parcelle&orderDir=desc");
    return "tri accepté";
  });

  // Geocoding: the local suggestions must work without Nominatim, while the
  // validation paths below never reach the upstream service.
  await check("GET /api/geocode/suggestions?q=ivandr (local, sans Nominatim)", async () => {
    const res = await call("GET", "/api/geocode/suggestions?q=ivandr");
    expectStatus(res, 200, "/api/geocode/suggestions?q=ivandr");
    assert(Array.isArray(res.body.data), "tableau data attendu");
    assert(res.body.data.length > 0, "aucune suggestion (seed admin manquant ?)");
    const [item] = res.body.data;
    assert(typeof item.display_name === "string", "display_name attendu");
    assert(Number.isFinite(item.lat) && Number.isFinite(item.lon), "lat/lon attendus");
    return `${res.body.data.length} suggestion(s)`;
  });

  await check("GET /api/geocode/suggestions?q=PARC-VONTO (parcelles + bbox)", async () => {
    const res = await call("GET", "/api/geocode/suggestions?q=PARC-VONTO");
    expectStatus(res, 200, "/api/geocode/suggestions?q=PARC-VONTO");
    const parcelles = res.body.data.filter((item) => item.level === "parcelle");
    assert(parcelles.length >= 3, `3 parcelles attendues, ${parcelles.length} reçue(s)`);
    assert(
      parcelles.slice(0, 3).every((item) => item.code.startsWith("PARC-VONTO-")),
      "préfixe PARC-VONTO attendu en tête"
    );
    parcelles.forEach(expectBbox);
    return `${parcelles.length} parcelle(s)`;
  });

  await check("GET /api/geocode/suggestions?q=parc-test-001 (casse ignorée)", async () => {
    const res = await call("GET", "/api/geocode/suggestions?q=parc-test-001");
    expectStatus(res, 200, "/api/geocode/suggestions?q=parc-test-001");
    const match = res.body.data.find(
      (item) => item.level === "parcelle" && item.code === "PARC-TEST-001"
    );
    assert(match, "PARC-TEST-001 absente des suggestions");
    expectBbox(match);
    return match.code;
  });

  await check("GET /api/geocode/suggestions?q=MG11 (code région + bbox)", async () => {
    const res = await call("GET", "/api/geocode/suggestions?q=MG11");
    expectStatus(res, 200, "/api/geocode/suggestions?q=MG11");
    const match = res.body.data.find(
      (item) => item.level === "region" && item.code === "MG11"
    );
    assert(match, "région MG11 absente des suggestions");
    expectBbox(match);
    return match.name;
  });

  await check("GET /api/geocode/suggestions?q=MG11117312 (code commune)", async () => {
    const res = await call("GET", "/api/geocode/suggestions?q=MG11117312");
    expectStatus(res, 200, "/api/geocode/suggestions?q=MG11117312");
    const match = res.body.data.find(
      (item) => item.level === "commune" && item.code === "MG11117312"
    );
    assert(match, "commune MG11117312 absente des suggestions");
    expectBbox(match);
    return match.name;
  });

  await check("GET /api/geocode/suggestions?q=MG11117312005 (code fokontany)", async () => {
    const res = await call("GET", "/api/geocode/suggestions?q=MG11117312005");
    expectStatus(res, 200, "/api/geocode/suggestions?q=MG11117312005");
    const match = res.body.data.find(
      (item) => item.level === "fokontany" && item.code === "MG11117312005"
    );
    assert(match, "fokontany MG11117312005 absent des suggestions");
    expectBbox(match);
    return match.name;
  });

  await check("GET /api/geocode/suggestions?q=Alakamisy Fenoarivo (nom)", async () => {
    const res = await call("GET", "/api/geocode/suggestions?q=Alakamisy%20Fenoarivo");
    expectStatus(res, 200, "/api/geocode/suggestions?q=Alakamisy Fenoarivo");
    const match = res.body.data.find(
      (item) => item.level === "commune" && item.code === "MG11117312"
    );
    assert(match, "commune Alakamisy Fenoarivo absente des suggestions");
    return match.display_name;
  });

  await check("GET /api/geocode/suggestions?q=a (400)", async () => {
    const res = await call("GET", "/api/geocode/suggestions?q=a");
    expectStatus(res, 400, "/api/geocode/suggestions?q=a");
    return res.body.error;
  });

  await check("GET /api/geocode/search sans q (400, sans appel réseau)", async () => {
    const res = await call("GET", "/api/geocode/search");
    expectStatus(res, 400, "/api/geocode/search");
    return res.body.error;
  });

  await check("GET /api/geocode/search?q=tana&region=Narnia (400)", async () => {
    const res = await call("GET", "/api/geocode/search?q=tana&region=Narnia");
    expectStatus(res, 400, "/api/geocode/search?region=Narnia");
    return res.body.error;
  });

  await check("GET /api/parcelle?region=MG11 (filtre administratif)", async () => {
    const res = await call("GET", "/api/parcelle?region=MG11");
    expectStatus(res, 200, "/api/parcelle?region=MG11");
    assert(Array.isArray(res.body.data), "tableau data attendu");
    return `${res.body.data.length} parcelle(s)`;
  });

  await check("GET /api/parcelle?commune=Fiadanana (400 + codes candidats)", async () => {
    const res = await call("GET", "/api/parcelle?commune=Fiadanana");
    expectStatus(res, 400, "/api/parcelle?commune=Fiadanana");
    assert(
      Array.isArray(res.body.candidates) && res.body.candidates.length > 1,
      "candidates attendus pour un nom ambigu"
    );
    return res.body.candidates.map((candidate) => candidate.code).join(", ");
  });

  await check("GET /api/parcelle?statut=reserve&reseau=electricite&distance_max=200", async () => {
    const res = await call(
      "GET",
      "/api/parcelle?statut=reserve&reseau=electricite&distance_max=200"
    );
    expectStatus(res, 200, "/api/parcelle?statut/reseau/distance_max");
    assert(Array.isArray(res.body.data), "tableau data attendu");
    return `${res.body.data.length} parcelle(s)`;
  });

  await check("GET /api/parcelle?statut_juridique=inconnu (400)", async () => {
    const res = await call("GET", "/api/parcelle?statut_juridique=inconnu");
    expectStatus(res, 400, "/api/parcelle?statut_juridique=inconnu");
    return res.body.error;
  });

  // Demo dataset (`npm run seed:demo`): one Vontovorona parcelle per statut,
  // covering the three legal statuses and surfaces from 1 to 20 km².
  const demoParcelles = [
    ["PARC-VONTO-001", "vendu", "certificat_foncier", 1_000_000],
    ["PARC-VONTO-002", "disponible", "titre", 10_000_000],
    ["PARC-VONTO-003", "reserve", "non_titre", 20_000_000],
  ];
  for (const [numero, statut, statutJuridique, superficieAttendue] of demoParcelles) {
    await check(`GET /api/parcelle/${numero} (démo ${statut}, ${superficieAttendue / 1e6} km²)`, async () => {
      const res = await call("GET", `/api/parcelle/${numero}`);
      expectStatus(res, 200, `/api/parcelle/${numero}`);
      const parcelle = res.body.data;
      assert(
        parcelle.code_statut === statut,
        `code_statut ${parcelle.code_statut} ≠ ${statut}`
      );
      assert(
        parcelle.statut_juridique_parcelle === statutJuridique,
        `statut_juridique ${parcelle.statut_juridique_parcelle} ≠ ${statutJuridique}`
      );
      const superficie = Number(parcelle.superficie_calculee_parcelle);
      assert(
        Math.abs(superficie - superficieAttendue) / superficieAttendue < 0.01,
        `superficie ${superficie} m² hors de ${superficieAttendue} m² ± 1 %`
      );
      return `${parcelle.code_statut}, ${Math.round(superficie)} m²`;
    });
  }

  await check("GET /api/parcelle?statut=vendu (démo)", async () => {
    const res = await call("GET", "/api/parcelle?statut=vendu");
    expectStatus(res, 200, "/api/parcelle?statut=vendu");
    assert(
      res.body.data.some((parcelle) => parcelle.numero_parcelle === "PARC-VONTO-001"),
      "PARC-VONTO-001 absente des parcelles vendues"
    );
    return `${res.body.data.length} parcelle(s) vendue(s)`;
  });

  await check("GET /api/parcelle?statut_juridique=certificat_foncier (démo)", async () => {
    const res = await call("GET", "/api/parcelle?statut_juridique=certificat_foncier");
    expectStatus(res, 200, "/api/parcelle?statut_juridique=certificat_foncier");
    assert(
      res.body.data.some((parcelle) => parcelle.numero_parcelle === "PARC-VONTO-001"),
      "PARC-VONTO-001 absente des parcelles sous certificat foncier"
    );
    return `${res.body.data.length} parcelle(s)`;
  });

  await check("GET /api/parcelle?reseau=eau&distance_max=1000 (démo)", async () => {
    const res = await call("GET", "/api/parcelle?reseau=eau&distance_max=1000");
    expectStatus(res, 200, "/api/parcelle?reseau=eau&distance_max=1000");
    assert(
      res.body.data.some((parcelle) => parcelle.numero_parcelle === "PARC-VONTO-001"),
      "PARC-VONTO-001 absente des parcelles à moins de 1 km d'un point d'eau"
    );
    return `${res.body.data.length} parcelle(s)`;
  });

  await check("GET /api/parcelle?fokontany=MG11117312005 (démo)", async () => {
    const res = await call("GET", "/api/parcelle?fokontany=MG11117312005");
    expectStatus(res, 200, "/api/parcelle?fokontany=MG11117312005");
    assert(
      res.body.data.some((parcelle) => parcelle.numero_parcelle === "PARC-VONTO-001"),
      "PARC-VONTO-001 absente du fokontany Antanety II"
    );
    return `${res.body.data.length} parcelle(s)`;
  });

  await check("GET /api/parcelle?region=MG11 (démo, trois statuts)", async () => {
    const res = await call("GET", "/api/parcelle?region=MG11");
    expectStatus(res, 200, "/api/parcelle?region=MG11");
    const numeros = new Set(res.body.data.map((parcelle) => parcelle.numero_parcelle));
    for (const [numero] of demoParcelles) {
      assert(numeros.has(numero), `${numero} absente de la région Analamanga`);
    }
    return `${res.body.data.length} parcelle(s) en MG11`;
  });

  await check("GET /api/parcelle/list?page=1&limit=10 (sans géométrie)", async () => {
    const res = await call("GET", "/api/parcelle/list?page=1&limit=10");
    expectStatus(res, 200, "/api/parcelle/list");
    assert(Array.isArray(res.body.data), "tableau data attendu");
    assert(res.body.data.length <= 10, "la page dépasse la limite de 10");
    assert(Number.isInteger(res.body.meta?.total), "meta.total entier attendu");
    assert(res.body.meta.total >= demoParcelles.length, "meta.total trop petit");
    for (const parcelle of res.body.data) {
      assert(
        !("geom_parcelle" in parcelle),
        "geom_parcelle ne doit pas être renvoyée"
      );
    }
    return `${res.body.data.length} ligne(s), total ${res.body.meta.total}`;
  });

  await check("GET /api/parcelle/list?page=2&limit=2 (pagination)", async () => {
    const first = await call("GET", "/api/parcelle/list?page=1&limit=2");
    const second = await call("GET", "/api/parcelle/list?page=2&limit=2");
    expectStatus(first, 200, "page 1");
    expectStatus(second, 200, "page 2");
    assert(second.body.data.length === 2, "deux lignes attendues page 2");
    assert(second.body.meta.page === 2, "meta.page attendu à 2");
    const firstIds = new Set(
      first.body.data.map((parcelle) => parcelle.numero_parcelle)
    );
    assert(
      second.body.data.every((parcelle) => !firstIds.has(parcelle.numero_parcelle)),
      "les pages ne doivent pas se chevaucher"
    );
    return `page 1: ${first.body.data.length}, page 2: ${second.body.data.length}`;
  });

  await check("GET /api/parcelle/list?region=MG11 (localisation et statut)", async () => {
    const res = await call("GET", "/api/parcelle/list?region=MG11&limit=50");
    expectStatus(res, 200, "/api/parcelle/list?region=MG11");
    const vonto = res.body.data.find(
      (parcelle) => parcelle.numero_parcelle === "PARC-VONTO-001"
    );
    assert(vonto, "PARC-VONTO-001 absente");
    assert(vonto.region === "Analamanga", `région ${vonto.region}`);
    assert(vonto.commune, "commune attendue");
    assert(vonto.fokontany, "fokontany attendu");
    assert(vonto.libelle_statut === "Vendu", `libelle_statut ${vonto.libelle_statut}`);
    assert(
      vonto.couleur_statut === "#c0392b",
      `couleur_statut ${vonto.couleur_statut}`
    );
    return `${vonto.region} / ${vonto.commune} / ${vonto.fokontany}`;
  });

  await check("GET /api/parcelle/list?statut=vendu (filtre partagé)", async () => {
    const res = await call("GET", "/api/parcelle/list?statut=vendu");
    expectStatus(res, 200, "/api/parcelle/list?statut=vendu");
    assert(res.body.data.length > 0, "au moins une parcelle vendue attendue");
    assert(
      res.body.data.every((parcelle) => parcelle.code_statut === "vendu"),
      "toutes les lignes doivent être vendues"
    );
    return `${res.body.data.length} parcelle(s)`;
  });

  await check("GET /api/parcelle/list?q=PARC-VONTO (recherche)", async () => {
    const res = await call("GET", "/api/parcelle/list?q=PARC-VONTO&limit=50");
    expectStatus(res, 200, "/api/parcelle/list?q");
    assert(res.body.data.length > 0, "au moins une parcelle attendue");
    assert(
      res.body.data.some(
        (parcelle) => parcelle.numero_parcelle === "PARC-VONTO-001"
      ),
      "PARC-VONTO-001 absente de la recherche"
    );
    return `${res.body.data.length} parcelle(s)`;
  });

  await check("GET /api/parcelle/list?statut_juridique=certificat_foncier", async () => {
    const res = await call(
      "GET",
      "/api/parcelle/list?statut_juridique=certificat_foncier&limit=50"
    );
    expectStatus(res, 200, "/api/parcelle/list?statut_juridique");
    assert(res.body.data.length > 0, "au moins une parcelle attendue");
    assert(
      res.body.data.every(
        (parcelle) => parcelle.statut_juridique_parcelle === "certificat_foncier"
      ),
      "toutes les lignes doivent porter le statut juridique demandé"
    );
    return `${res.body.data.length} parcelle(s)`;
  });

  await check("GET /api/territoire/regions", async () => {
    const res = await call("GET", "/api/territoire/regions");
    expectStatus(res, 200, "/api/territoire/regions");
    assert(
      res.body.data.some((region) => region.code === "MG11"),
      "région MG11 absente"
    );
    return `${res.body.data.length} région(s)`;
  });

  await check("GET /api/territoire/communes?regionCode=MG11", async () => {
    const res = await call("GET", "/api/territoire/communes?regionCode=MG11");
    expectStatus(res, 200, "/api/territoire/communes");
    assert(res.body.data.length > 0, "au moins une commune attendue");
    return `${res.body.data.length} commune(s)`;
  });

  await check("GET /api/territoire/fokontany?regionCode=MG11", async () => {
    const res = await call("GET", "/api/territoire/fokontany?regionCode=MG11");
    expectStatus(res, 200, "/api/territoire/fokontany");
    assert(
      res.body.data.some((fokontany) => fokontany.name === "Antanety II"),
      "fokontany Antanety II absent"
    );
    return `${res.body.data.length} fokontany`;
  });

  await check("GET /api/parcelle/list?orderBy=prix_parcelle&orderDir=desc", async () => {
    const res = await call(
      "GET",
      "/api/parcelle/list?orderBy=prix_parcelle&orderDir=desc&limit=50"
    );
    expectStatus(res, 200, "/api/parcelle/list?orderBy=prix_parcelle");
    const prices = res.body.data.map((parcelle) => Number(parcelle.prix_parcelle));
    const sorted = [...prices].sort((a, b) => b - a);
    assert(
      JSON.stringify(prices) === JSON.stringify(sorted),
      "tri décroissant attendu sur le prix"
    );
    return `${prices[0]} Ar en premier`;
  });

  await check("GET /api/parcelle/list?limit=0 (400)", async () => {
    const res = await call("GET", "/api/parcelle/list?limit=0");
    expectStatus(res, 400, "/api/parcelle/list?limit=0");
    return res.body.error;
  });

  await check("GET /api/parcelle/list?page=abc (400)", async () => {
    const res = await call("GET", "/api/parcelle/list?page=abc");
    expectStatus(res, 400, "/api/parcelle/list?page=abc");
    return res.body.error;
  });

  const statutOk = await check("POST /api/statut", async () => {
    const res = await call("POST", "/api/statut", {
      code_statut: IDs.statut,
      libelle_statut: `Smoke ${SUFFIX}`,
      couleur_statut: "#1e88e5",
    });
    expectStatus(res, 201, "/api/statut");
    created.statut = IDs.statut;
    return IDs.statut;
  });

  const envOk = await check("POST /api/environnement", async () => {
    const res = await call("POST", "/api/environnement", {
      nom_environnement: IDs.environnementNom,
      categorie_environnement: "reseau",
      type_environnement: "route",
      niveau_environnement: "faible",
    });
    expectStatus(res, 201, "/api/environnement");
    created.environnement = res.body.data.numero_environnement;
    return `numero_environnement=${created.environnement}`;
  });

  await check("GET /api/environnement/{id}", async () => {
    assert(envOk, "création de l'environnement requise");
    const res = await call("GET", `/api/environnement/${created.environnement}`);
    expectStatus(res, 200, `/api/environnement/${created.environnement}`);
    return res.body.data.nom_environnement;
  });

  const parcelleOk = await check("POST /api/parcelle", async () => {
    assert(statutOk, "création du statut requise");
    const res = await call("POST", "/api/parcelle", {
      numero_parcelle: IDs.parcelle,
      geom_parcelle: GEOM,
      superficie_declaree_parcelle: 1500,
      prix_parcelle: 1000,
      statut_juridique_parcelle: "titre",
      methode_leve_parcelle: "gnss",
      code_statut: IDs.statut,
      numero_compte: NUMERO_COMPTE,
    });
    expectStatus(res, 201, "/api/parcelle");
    created.parcelle = IDs.parcelle;
    return `superficie calculée = ${res.body.data.superficie_calculee_parcelle}`;
  });

  if (!parcelleOk && created.statut) {
    console.log(
      `\nAstuce : si le POST /api/parcelle a échoué en 500, le compte ${NUMERO_COMPTE} n'existe probablement pas.` +
        `\n        Lancez « node scripts/init-db.js » ou passez SMOKE_NUMERO_COMPTE=<id existant>.\n`
    );
  }

  await check("GET /api/parcelle/{id} (géométrie relue)", async () => {
    assert(parcelleOk, "création de la parcelle requise");
    const res = await call("GET", `/api/parcelle/${IDs.parcelle}`);
    expectStatus(res, 200, `/api/parcelle/${IDs.parcelle}`);
    assert(res.body.data.geom_parcelle?.type === "MultiPolygon", "geom_parcelle doit être un MultiPolygon");
    return "MultiPolygon";
  });

  await check("POST /api/parcelle refuse une géométrie Polygon (400)", async () => {
    const res = await call("POST", "/api/parcelle", {
      numero_parcelle: `${IDs.parcelle}-BAD`,
      geom_parcelle: { type: "Polygon", coordinates: GEOM.coordinates[0] },
      statut_juridique_parcelle: "titre",
      methode_leve_parcelle: "gnss",
      code_statut: IDs.statut,
      numero_compte: NUMERO_COMPTE,
    });
    expectStatus(res, 400, "/api/parcelle (Polygon)");
    assert(/MultiPolygon/.test(res.body.error), "message d'erreur MultiPolygon attendu");
    return res.body.error;
  });

  await check("PUT /api/parcelle/{id}", async () => {
    assert(parcelleOk, "création de la parcelle requise");
    const res = await call("PUT", `/api/parcelle/${IDs.parcelle}`, { prix_parcelle: 2000 });
    expectStatus(res, 200, `/api/parcelle/${IDs.parcelle}`);
    assert(Number(res.body.data.prix_parcelle) === 2000, "prix_parcelle non mis à jour");
    return "prix_parcelle=2000";
  });

  await check("POST /api/fournir", async () => {
    assert(parcelleOk && envOk, "parcelle et environnement requis");
    const res = await call("POST", "/api/fournir", {
      numero_parcelle: IDs.parcelle,
      numero_environnement: created.environnement,
      distance_fournir: 15.5,
    });
    expectStatus(res, 201, "/api/fournir");
    created.fournir = true;
    return "relation créée";
  });

  await check("GET /api/fournir/{parcelle}/{environnement}", async () => {
    assert(created.fournir, "création de la relation requise");
    const res = await call("GET", `/api/fournir/${IDs.parcelle}/${created.environnement}`);
    expectStatus(res, 200, `/api/fournir/${IDs.parcelle}/${created.environnement}`);
    return `distance=${res.body.data.distance_fournir}`;
  });

  await check("PUT /api/fournir/{parcelle}/{environnement}", async () => {
    assert(created.fournir, "création de la relation requise");
    const res = await call("PUT", `/api/fournir/${IDs.parcelle}/${created.environnement}`, { distance_fournir: 20 });
    expectStatus(res, 200, `/api/fournir/${IDs.parcelle}/${created.environnement}`);
    assert(Number(res.body.data.distance_fournir) === 20, "distance_fournir non mise à jour");
    return "distance_fournir=20";
  });

  await check("PUT /api/fournir sans distance (400)", async () => {
    assert(created.fournir, "création de la relation requise");
    const res = await call("PUT", `/api/fournir/${IDs.parcelle}/${created.environnement}`, {});
    expectStatus(res, 400, "/api/fournir (corps vide)");
    return res.body.error;
  });

  await check("GET /api/parcelle/{id} inexistante (404)", async () => {
    const res = await call("GET", "/api/parcelle/UNKNOWN-SMOKE");
    expectStatus(res, 404, "/api/parcelle/UNKNOWN-SMOKE");
    return res.body.error;
  });

  await check("DELETE /api/fournir/{parcelle}/{environnement}", async () => {
    assert(created.fournir, "relation absente");
    const res = await call("DELETE", `/api/fournir/${IDs.parcelle}/${created.environnement}`);
    expectStatus(res, 200, "/api/fournir");
    created.fournir = false;
    return "relation supprimée";
  });

  await check("DELETE /api/parcelle/{id}", async () => {
    assert(parcelleOk, "parcelle absente");
    const res = await call("DELETE", `/api/parcelle/${IDs.parcelle}`);
    expectStatus(res, 200, "/api/parcelle");
    created.parcelle = null;
    return "parcelle supprimée";
  });

  await check("DELETE /api/environnement/{id}", async () => {
    assert(envOk, "environnement absent");
    const res = await call("DELETE", `/api/environnement/${created.environnement}`);
    expectStatus(res, 200, "/api/environnement");
    created.environnement = null;
    return "environnement supprimé";
  });

  await check("DELETE /api/statut/{id}", async () => {
    assert(statutOk, "statut absent");
    const res = await call("DELETE", `/api/statut/${IDs.statut}`);
    expectStatus(res, 200, "/api/statut");
    created.statut = null;
    return "statut supprimé";
  });

  await check("GET /api/parcelle/{id} après suppression (404)", async () => {
    const res = await call("GET", `/api/parcelle/${IDs.parcelle}`);
    expectStatus(res, 404, "/api/parcelle (après DELETE)");
    return res.body.error;
  });
}

try {
  await main();
} catch (error) {
  record("Exécution interrompue", false, error.message);
} finally {
  await cleanup();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} vérifications réussies`);
  if (failed.length) {
    console.log(`Échecs :\n${failed.map((f) => `  - ${f.name}`).join("\n")}`);
  }
  process.exit(failed.length ? 1 : 0);
}
