import path from "node:path";
import AdmZip from "adm-zip";
import { createExtractorFromData } from "node-unrar-js";

const ACCEPTED_TERRAIN_EXTENSIONS = new Set([".geojson", ".json", ".js", ".zip", ".rar"]);
const POLYGON_TYPES = new Set(["Polygon", "MultiPolygon"]);
const MAX_FEATURES = 100;
const MAX_ARCHIVE_ENTRIES = 200;
const MAX_UNCOMPRESSED_BYTES = 50 * 1024 * 1024;

/** Detecte une archive a partir de ses octets, pas de son extension. */
function detectArchiveType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;

  if (buffer[0] === 0x50 && buffer[1] === 0x4b) return "zip";
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x61 &&
    buffer[2] === 0x72 &&
    buffer[3] === 0x21
  ) {
    return "rar";
  }

  return null;
}

function assertSafeEntryName(name) {
  const normalized = String(name || "").replace(/\\/g, "/");
  if (normalized.includes("\0") || normalized.split("/").includes("..")) {
    throw new TerrainImportError(
      "Archive refusee : un chemin contient '..' ou un caractere interdit."
    );
  }
}

/**
 * Erreur de lecture du document terrain, convertie en reponse 400 par le controleur.
 */
export class TerrainImportError extends Error {
  constructor(message, { status = 400, code = "invalid_terrain" } = {}) {
    super(message);
    this.name = "TerrainImportError";
    this.status = status;
    this.code = code;
  }
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Accepte un JSON brut ou le fichier `.js` produit par qgis2web
 * (`var json_xxx = { ... };`).
 */
function parseCollectionText(text) {
  if (typeof text !== "string") return null;

  const cleaned = text.replace(/^\uFEFF/, "").trim();
  if (!cleaned) return null;

  const assignment = cleaned.match(/^\s*(?:var|let|const)\s+[\w$]+\s*=\s*/);
  const jsonText = assignment
    ? cleaned.slice(assignment[0].length).replace(/;\s*$/, "")
    : cleaned;

  const parsed = parseJson(jsonText);
  return parsed && typeof parsed === "object" ? parsed : null;
}

function toFeatureArray(value) {
  if (!value || typeof value !== "object") return null;

  if (value.type === "FeatureCollection") {
    if (!Array.isArray(value.features)) return null;
    return { crs: value.crs, features: value.features };
  }

  if (value.type === "Feature") {
    return { crs: value.crs, features: [value] };
  }

  if (POLYGON_TYPES.has(value.type)) {
    return {
      crs: value.crs,
      features: [{ type: "Feature", properties: {}, geometry: value }],
    };
  }

  if (value.type === "GeometryCollection" && Array.isArray(value.geometries)) {
    return {
      crs: value.crs,
      features: value.geometries
        .filter((geometry) => POLYGON_TYPES.has(geometry?.type))
        .map((geometry) => ({ type: "Feature", properties: {}, geometry })),
    };
  }

  return null;
}

function assertSupportedCrs(crs, source) {
  const name = crs?.properties?.name;
  if (!name) return;

  const normalized = String(name).toUpperCase();
  if (normalized.includes("CRS84") || normalized.includes("4326")) return;

  throw new TerrainImportError(
    `Le systeme de coordonnees de ${source} n'est pas supporte. Utilisez du WGS84 (EPSG:4326 ou CRS84).`
  );
}

function normalizeRing(ring) {
  if (!Array.isArray(ring) || ring.length < 3) {
    throw new Error("un anneau doit contenir au moins trois points");
  }

  const points = [];
  for (const point of ring) {
    if (!Array.isArray(point) || point.length < 2) {
      throw new Error("chaque point doit etre une paire [longitude, latitude]");
    }

    const lon = Number(point[0]);
    const lat = Number(point[1]);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
      throw new Error("coordonnees non numeriques");
    }
    if (lon < -180 || lon > 180 || lat < -90 || lat > 90) {
      throw new Error("coordonnees hors des limites WGS84");
    }

    const previous = points[points.length - 1];
    if (previous && previous[0] === lon && previous[1] === lat) continue;
    points.push([lon, lat]);
  }

  if (points.length < 3) {
    throw new Error("un anneau doit contenir au moins trois points distincts");
  }

  const first = points[0];
  const last = points[points.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    points.push([first[0], first[1]]);
  }

  if (points.length < 4) {
    throw new Error("un anneau ferme doit contenir au moins quatre points");
  }

  return points;
}

function normalizePolygon(polygon) {
  if (!Array.isArray(polygon) || polygon.length === 0) {
    throw new Error("un polygone doit contenir au moins un anneau");
  }
  return polygon.map(normalizeRing);
}

function geometryToMultiPolygon(geometry) {
  if (!geometry || typeof geometry !== "object") {
    throw new Error("geometrie absente");
  }

  if (geometry.type === "Polygon") {
    return {
      type: "MultiPolygon",
      coordinates: [normalizePolygon(geometry.coordinates)],
    };
  }

  if (geometry.type === "MultiPolygon") {
    if (!Array.isArray(geometry.coordinates) || geometry.coordinates.length === 0) {
      throw new Error("MultiPolygon sans coordonnees");
    }
    return {
      type: "MultiPolygon",
      coordinates: geometry.coordinates.map(normalizePolygon),
    };
  }

  throw new Error(`type de geometrie non supporte : ${geometry.type || "inconnu"}`);
}

function normalizeFeatures(collection, source) {
  assertSupportedCrs(collection.crs, source);

  const features = [];

  for (const [index, feature] of collection.features.entries()) {
    const geometry = feature?.geometry;

    try {
      if (geometry?.type === "GeometryCollection") {
        for (const child of geometry.geometries || []) {
          if (!POLYGON_TYPES.has(child?.type)) continue;
          features.push({
            index: features.length,
            geometry: geometryToMultiPolygon(child),
            properties:
              feature.properties && typeof feature.properties === "object"
                ? feature.properties
                : {},
          });
        }
        continue;
      }

      features.push({
        index: features.length,
        geometry: geometryToMultiPolygon(geometry),
        properties:
          feature?.properties && typeof feature.properties === "object"
            ? feature.properties
            : {},
      });
    } catch (error) {
      throw new TerrainImportError(
        `Geometrie invalide pour la parcelle ${index + 1} de ${source} : ${error.message}.`
      );
    }
  }

  if (features.length === 0) {
    throw new TerrainImportError(
      `Aucun polygone exploitable dans ${source}. Utilisez un GeoJSON de type Polygon ou MultiPolygon.`
    );
  }

  if (features.length > MAX_FEATURES) {
    throw new TerrainImportError(
      `Le fichier contient ${features.length} parcelles. La limite est de ${MAX_FEATURES} par import.`
    );
  }

  return features.map((feature, index) => ({ ...feature, index }));
}

function entryScore(name) {
  const lower = String(name || "").toLowerCase();
  if (lower.endsWith(".js.map")) return -10;

  let score = 0;
  if (/(^|\/)data\//.test(lower)) score += 4;
  if (lower.endsWith(".geojson") || lower.endsWith(".json")) score += 3;
  if (lower.endsWith(".js")) score += 2;
  return score;
}

function isDataEntry(name) {
  return /\.(geojson|json|js)$/i.test(name) && !/\.js\.map$/i.test(name);
}

function collectionFromText(text, source) {
  const parsed = parseCollectionText(text);
  const collection = toFeatureArray(parsed);
  if (!collection) return null;
  return { ...collection, source };
}

function collectionFromZip(buffer) {
  let zip;
  try {
    zip = new AdmZip(buffer);
  } catch {
    throw new TerrainImportError("Archive ZIP illisible.");
  }

  const entries = zip.getEntries().filter((entry) => !entry.isDirectory);
  if (entries.length > MAX_ARCHIVE_ENTRIES) {
    throw new TerrainImportError("Archive ZIP trop volumineuse : trop de fichiers.");
  }

  let uncompressedBytes = 0;
  for (const entry of entries) {
    assertSafeEntryName(entry.entryName);
    uncompressedBytes += Number(entry.header.size || 0);
    if (uncompressedBytes > MAX_UNCOMPRESSED_BYTES) {
      throw new TerrainImportError(
        "Archive ZIP trop volumineuse une fois decompressee (maximum 50 Mo)."
      );
    }
  }

  const candidates = entries
    .filter((entry) => isDataEntry(entry.entryName))
    .sort((a, b) => entryScore(b.entryName) - entryScore(a.entryName));

  for (const entry of candidates) {
    if (entry.header.size > MAX_UNCOMPRESSED_BYTES) continue;

    const collection = collectionFromText(entry.getData().toString("utf8"), entry.entryName);
    if (collection) return collection;
  }

  throw new TerrainImportError("Aucun GeoJSON exploitable dans l'archive ZIP.");
}

async function collectionFromRar(buffer) {
  const data = buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  );

  let extractor;
  try {
    extractor = await createExtractorFromData({ data });
  } catch {
    throw new TerrainImportError("Archive RAR illisible.");
  }

  const headers = [...extractor.getFileList().fileHeaders].filter(
    (header) => !header.flags.directory
  );

  if (headers.length > MAX_ARCHIVE_ENTRIES) {
    throw new TerrainImportError("Archive RAR trop volumineuse : trop de fichiers.");
  }

  let uncompressedBytes = 0;
  for (const header of headers) {
    assertSafeEntryName(header.name);
    uncompressedBytes += Number(header.unpSize || 0);
    if (uncompressedBytes > MAX_UNCOMPRESSED_BYTES) {
      throw new TerrainImportError(
        "Archive RAR trop volumineuse une fois decompressee (maximum 50 Mo)."
      );
    }
  }

  const candidates = headers
    .filter((header) => isDataEntry(header.name))
    .sort((a, b) => entryScore(b.name) - entryScore(a.name));

  for (const header of candidates) {
    if (header.unpSize > MAX_UNCOMPRESSED_BYTES) continue;

    let file;
    try {
      file = [...extractor.extract({ files: [header.name] }).files][0];
    } catch {
      continue;
    }
    if (!file?.extraction) continue;

    const collection = collectionFromText(
      Buffer.from(file.extraction).toString("utf8"),
      header.name
    );
    if (collection) return collection;
  }

  throw new TerrainImportError("Aucun GeoJSON exploitable dans l'archive RAR.");
}

/**
 * Lit un document terrain et renvoie toutes ses parcelles normalisees.
 *
 * @param {Buffer} buffer Contenu du fichier envoye.
 * @param {string} filename Nom original, utilise pour le type et les messages.
 * @returns {Promise<{ source: string, features: Array<{index: number, geometry: object, properties: object}> }>}
 */
export async function extractFeatures(buffer, filename) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new TerrainImportError("Le document terrain est vide.");
  }

  const extension = path.extname(filename || "").toLowerCase();
  if (!ACCEPTED_TERRAIN_EXTENSIONS.has(extension)) {
    throw new TerrainImportError(
      "Format du document terrain non supporte. Utilisez .geojson, .json, .js, .zip ou .rar."
    );
  }

  let collection;
  const archiveType = detectArchiveType(buffer);

  if (archiveType === "zip") {
    collection = collectionFromZip(buffer);
  } else if (archiveType === "rar") {
    collection = await collectionFromRar(buffer);
  } else if (extension === ".zip" || extension === ".rar") {
    throw new TerrainImportError(
      "Le fichier ne correspond pas a une archive ZIP ou RAR valide."
    );
  } else {
    collection = collectionFromText(buffer.toString("utf8"), filename);
    if (!collection) {
      throw new TerrainImportError(
        "Le document terrain ne contient pas un GeoJSON lisible."
      );
    }
  }

  return {
    source: collection.source || filename,
    features: normalizeFeatures(collection, collection.source || filename),
  };
}

/**
 * Selectionne une parcelle par son index dans le resultat de `extractFeatures`.
 */
export function selectFeature(result, index) {
  const features = result?.features || [];
  if (!Number.isInteger(index) || index < 0 || index >= features.length) {
    throw new TerrainImportError(
      `La parcelle ${index + 1} est introuvable : le fichier contient ${features.length} parcelle(s).`
    );
  }
  return features[index];
}

/**
 * Cherche une valeur numerique dans les proprietes d'une feature, sans tenir
 * compte de la casse (`Prix`, `prix`, `price`, `Superficie`, `surface`, ...).
 */
export function readPropertyNumber(properties, keys) {
  if (!properties || typeof properties !== "object") return null;

  const entries = Object.entries(properties);
  for (const key of keys) {
    const found = entries.find(
      ([entryKey]) => entryKey.toLowerCase() === key.toLowerCase()
    );
    if (!found) continue;

    const raw = found[1];
    if (raw === null || raw === undefined || raw === "") continue;

    const value =
      typeof raw === "string" ? raw.replace(/\s/g, "").replace(",", ".") : raw;
    const number = Number(value);
    if (Number.isFinite(number) && number >= 0) return number;
  }

  return null;
}

/** Cherche une valeur texte dans les proprietes, sans tenir compte des accents. */
export function readPropertyString(properties, keys) {
  if (!properties || typeof properties !== "object") return null;

  const normalizeKey = (value) =>
    String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const wanted = new Set(keys.map(normalizeKey));
  for (const [entryKey, raw] of Object.entries(properties)) {
    if (!wanted.has(normalizeKey(entryKey))) continue;
    if (raw === null || raw === undefined) continue;

    const text = String(raw).trim();
    if (text) return text;
  }

  return null;
}
