#!/usr/bin/env node
/**
 * Builds the versioned subset of the OCHA boundary dataset used by the seed.
 *
 * Source (not versioned, ~200 MB): db/mdg_admin_boundaries.geojson/
 * Output (versioned, ~4 MB):        db/admin/analamanga-itasy.geojson.gz
 *
 * Only regions, communes and fokontany of the selected regions are kept.
 * Geometry is passed through untouched; the seed sanitizes it in PostGIS.
 *
 * Usage:
 *   node scripts/build-admin-dataset.js
 *   ADMIN_REGIONS=MG11 node scripts/build-admin-dataset.js
 */
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");

const SOURCE_DIR = path.join(repoRoot, "db", "mdg_admin_boundaries.geojson");
const OUTPUT_FILE = path.join(repoRoot, "db", "admin", "analamanga-itasy.geojson.gz");

const REGION_CODES = (process.env.ADMIN_REGIONS || "MG11,MG13")
  .split(",")
  .map((code) => code.trim().toUpperCase())
  .filter(Boolean);

function readFeatures(fileName) {
  const file = path.join(SOURCE_DIR, fileName);
  if (!fs.existsSync(file)) {
    throw new Error(
      `Source introuvable: ${file}\n` +
        "Extrayez db/mdg_admin_boundaries.geojson.zip dans db/mdg_admin_boundaries.geojson/."
    );
  }
  return JSON.parse(fs.readFileSync(file, "utf8")).features;
}

function toRegionProps(props) {
  return {
    level: "region",
    code: props.adm1_pcode,
    name: props.adm1_name,
    region_code: props.adm1_pcode,
    region_name: props.adm1_name,
    commune_code: null,
    commune_name: null,
  };
}

function toCommuneProps(props) {
  return {
    level: "commune",
    code: props.adm3_pcode,
    name: props.adm3_name,
    region_code: props.adm1_pcode,
    region_name: props.adm1_name,
    commune_code: props.adm3_pcode,
    commune_name: props.adm3_name,
  };
}

function toFokontanyProps(props) {
  return {
    level: "fokontany",
    code: props.adm4_pcode,
    name: props.adm4_name,
    region_code: props.adm1_pcode,
    region_name: props.adm1_name,
    commune_code: props.adm3_pcode,
    commune_name: props.adm3_name,
  };
}

const inScope = (props) => REGION_CODES.includes((props.adm1_pcode || "").toUpperCase());
const toFeature = (feature, props) => ({ type: "Feature", properties: props, geometry: feature.geometry });

function build() {
  const regions = readFeatures("mdg_admin1.geojson")
    .filter((feature) => inScope(feature.properties))
    .map((feature) => toFeature(feature, toRegionProps(feature.properties)));

  const communes = readFeatures("mdg_admin3.geojson")
    .filter((feature) => inScope(feature.properties))
    .map((feature) => toFeature(feature, toCommuneProps(feature.properties)));

  const fokontany = readFeatures("mdg_admin4.geojson")
    .filter((feature) => inScope(feature.properties))
    .map((feature) => toFeature(feature, toFokontanyProps(feature.properties)));

  if (regions.length === 0) {
    throw new Error(`Aucune région trouvée pour ${REGION_CODES.join(", ")}`);
  }

  const collection = {
    type: "FeatureCollection",
    properties: {
      source: "OCHA/HDX Madagascar admin boundaries",
      regions: REGION_CODES,
      built_at: new Date().toISOString(),
    },
    features: [...regions, ...communes, ...fokontany],
  };

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  const raw = Buffer.from(JSON.stringify(collection));
  const gz = zlib.gzipSync(raw, { level: 9 });
  fs.writeFileSync(OUTPUT_FILE, gz);

  console.log(`régions   : ${regions.length}`);
  console.log(`communes  : ${communes.length}`);
  console.log(`fokontany : ${fokontany.length}`);
  console.log(`brut      : ${(raw.length / 1048576).toFixed(2)} Mo`);
  console.log(`écrit     : ${path.relative(repoRoot, OUTPUT_FILE)} (${(gz.length / 1048576).toFixed(2)} Mo)`);
}

try {
  build();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
