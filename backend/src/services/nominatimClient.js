/**
 * Minimal Nominatim client for the backend.
 *
 * The public Nominatim instance forbids autocompletion, hence this client is
 * only used by `GET /api/geocode/search`; suggestions are served by PostGIS.
 * It implements the usage policy requirements:
 *  - a descriptive User-Agent (and optional contact email),
 *  - at most one request per second (serialized queue),
 *  - an on-disk-free TTL cache,
 *  - de-duplication of identical in-flight requests.
 *
 * When the queue is too long the request is rejected with UpstreamBusyError so
 * the controller can answer 429 + Retry-After instead of piling up.
 */
import dotenv from "dotenv";

dotenv.config();

const BASE_URL = (process.env.NOMINATIM_BASE_URL || "https://nominatim.openstreetmap.org").replace(/\/+$/, "");
const USER_AGENT =
  process.env.NOMINATIM_USER_AGENT ||
  "TanyMG/1.0 (foncier Madagascar; +https://github.com/AntsaIsMe/tanyMG)";
const CONTACT_EMAIL = process.env.NOMINATIM_EMAIL || "";
const MIN_INTERVAL_MS = Number(process.env.NOMINATIM_MIN_INTERVAL_MS || 1000);
const CACHE_TTL_MS = Number(process.env.NOMINATIM_CACHE_TTL_MS || 5 * 60 * 1000);
const CACHE_MAX_ENTRIES = Number(process.env.NOMINATIM_CACHE_MAX || 500);
const MAX_QUEUE_WAIT_MS = Number(process.env.NOMINATIM_MAX_QUEUE_WAIT_MS || 3000);
const REQUEST_TIMEOUT_MS = Number(process.env.NOMINATIM_TIMEOUT_MS || 8000);

export const ATTRIBUTION = "© OpenStreetMap contributors";

export class UpstreamBusyError extends Error {
  constructor(retryAfterSeconds) {
    super("Nominatim est momentanément surchargé.");
    this.name = "UpstreamBusyError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class UpstreamError extends Error {
  constructor(message) {
    super(message);
    this.name = "UpstreamError";
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let lastRequestStartedAt = 0;
let queue = Promise.resolve();

/**
 * Serializes calls so that two upstream requests are always at least
 * MIN_INTERVAL_MS apart. Rejects early (instead of waiting forever) when the
 * estimated wait exceeds MAX_QUEUE_WAIT_MS.
 */
function schedule(task) {
  const result = queue.then(async () => {
    const wait = Math.max(0, lastRequestStartedAt + MIN_INTERVAL_MS - Date.now());
    if (wait > MAX_QUEUE_WAIT_MS) {
      throw new UpstreamBusyError(Math.ceil(wait / 1000));
    }
    if (wait > 0) await sleep(wait);
    lastRequestStartedAt = Date.now();
    return task();
  });
  queue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

const cache = new Map();
const inFlight = new Map();

function readCache(key) {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return entry.value;
}

function writeCache(key, value) {
  if (cache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function buildUrl(path, params) {
  const url = new URL(`${BASE_URL}${path}`);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(name, String(value));
    }
  }
  if (CONTACT_EMAIL) url.searchParams.set("email", CONTACT_EMAIL);
  return url.toString();
}

async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
        "Accept-Language": "fr,en;q=0.8",
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new UpstreamError(`Nominatim injoignable: ${error.message}`);
  }

  if (response.status === 429 || response.status === 503) {
    const retryAfter = Number(response.headers.get("retry-after"));
    throw new UpstreamBusyError(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 1);
  }

  if (!response.ok) {
    throw new UpstreamError(`Nominatim a répondu HTTP ${response.status}`);
  }

  try {
    return await response.json();
  } catch (error) {
    throw new UpstreamError(`Réponse Nominatim illisible: ${error.message}`);
  }
}

function request(url) {
  const cached = readCache(url);
  if (cached !== undefined) return Promise.resolve(cached);

  if (inFlight.has(url)) return inFlight.get(url);

  const promise = schedule(() => fetchJson(url))
    .then((value) => {
      writeCache(url, value);
      return value;
    })
    .finally(() => {
      inFlight.delete(url);
    });

  inFlight.set(url, promise);
  return promise;
}

/**
 * Calls Nominatim /search restricted to Madagascar.
 *
 * @param {object} options
 * @param {string} options.q Free-text query.
 * @param {number} options.limit Maximum number of results requested upstream.
 * @param {string} [options.viewbox] "lon_min,lat_max,lon_max,lat_min".
 * @param {boolean} [options.bounded] Restrict results to the viewbox.
 * @returns {Promise<object[]>} Raw Nominatim results (jsonv2).
 */
export async function searchNominatim({ q, limit, viewbox, bounded }) {
  const url = buildUrl("/search", {
    format: "jsonv2",
    q,
    countrycodes: "mg",
    addressdetails: 1,
    dedupe: 1,
    limit,
    viewbox,
    bounded: bounded ? 1 : undefined,
  });

  const payload = await request(url);
  if (!Array.isArray(payload)) {
    throw new UpstreamError("Réponse Nominatim inattendue: tableau attendu.");
  }
  return payload;
}

export const nominatimConfig = {
  baseUrl: BASE_URL,
  userAgent: USER_AGENT,
  minIntervalMs: MIN_INTERVAL_MS,
  cacheTtlMs: CACHE_TTL_MS,
  maxQueueWaitMs: MAX_QUEUE_WAIT_MS,
};
