/**
 * OpenRouteService client for routing.
 *
 * Supports `driving-car` and `foot-walking` profiles, returns the route
 * geometry in GeoJSON along with distance (m) and duration (s).
 *
 * Usage policy:
 *  - API key passed in the `Authorization` header (OPENROUTE_KEY);
 *  - at most one request per second (serialised queue);
 *  - on-disk-free TTL cache + de-duplication of identical in-flight requests;
 *  - degrades gracefully when the key is missing or the service is busy.
 */
import dotenv from "dotenv";

dotenv.config();

const BASE_URL = (process.env.ROUTING_BASE_URL || "https://api.openrouteservice.org").replace(/\/+$/, "");
const API_KEY = process.env.OPENROUTE_KEY || "";
const REQUEST_TIMEOUT_MS = Number(process.env.ROUTING_TIMEOUT_MS || 5000);
const CACHE_TTL_MS = Number(process.env.ROUTING_CACHE_TTL_MS || 5 * 60 * 1000);
const CACHE_MAX_ENTRIES = Number(process.env.ROUTING_CACHE_MAX || 500);
const MAX_QUEUE_WAIT_MS = Number(process.env.ROUTING_MAX_QUEUE_WAIT_MS || 3000);
const MIN_INTERVAL_MS = Number(process.env.ROUTING_MIN_INTERVAL_MS || 1000);

// ORS error codes meaning "no route / no routable point".
const NO_ROUTE_CODES = new Set([2009, 2010, 2011]);

export const ATTRIBUTION = "© OpenRouteService, OpenStreetMap contributors";

export class RoutingConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "RoutingConfigError";
  }
}

export class RoutingUpstreamBusyError extends Error {
  constructor(retryAfterSeconds) {
    super("OpenRouteService est momentanément surchargé.");
    this.name = "RoutingUpstreamBusyError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class RoutingUpstreamError extends Error {
  constructor(message) {
    super(message);
    this.name = "RoutingUpstreamError";
  }
}

export class RoutingNoRouteError extends Error {
  constructor(message) {
    super(message);
    this.name = "RoutingNoRouteError";
  }
}

export const MODES = {
  driving: "driving-car",
  foot: "foot-walking",
};

export function isConfigured() {
  return Boolean(API_KEY);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let lastRequestStartedAt = 0;
let queue = Promise.resolve();

function schedule(task) {
  const result = queue.then(async () => {
    const wait = Math.max(0, lastRequestStartedAt + MIN_INTERVAL_MS - Date.now());
    if (wait > MAX_QUEUE_WAIT_MS) {
      throw new RoutingUpstreamBusyError(Math.ceil(wait / 1000));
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

function buildUrl(profile) {
  return `${BASE_URL}/v2/directions/${profile}/geojson`;
}

function readErrorCode(payload) {
  const code = payload?.error?.code;
  return Number.isInteger(code) ? code : null;
}

async function postJson(url, body) {
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: API_KEY,
        "Content-Type": "application/json",
        Accept: "application/geo+json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new RoutingUpstreamError(`OpenRouteService injoignable: ${error.message}`);
  }

  if (response.status === 429 || response.status === 503) {
    const retryAfter = Number(response.headers.get("retry-after"));
    throw new RoutingUpstreamBusyError(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 1);
  }

  if (response.status === 404) {
    throw new RoutingNoRouteError("Aucun itinéraire trouvé entre ces deux points.");
  }

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      // Non-JSON error body, fall through to the generic upstream error.
    }

    if (response.status === 400 && NO_ROUTE_CODES.has(readErrorCode(payload))) {
      throw new RoutingNoRouteError("Aucun itinéraire trouvé entre ces deux points.");
    }

    throw new RoutingUpstreamError(`OpenRouteService a répondu HTTP ${response.status}`);
  }

  try {
    return await response.json();
  } catch (error) {
    throw new RoutingUpstreamError(`Réponse OpenRouteService illisible: ${error.message}`);
  }
}

function request(key, task) {
  const cached = readCache(key);
  if (cached !== undefined) return Promise.resolve(cached);

  if (inFlight.has(key)) return inFlight.get(key);

  const promise = schedule(task)
    .then((value) => {
      writeCache(key, value);
      return value;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
}

/**
 * Calcule un itinéraire entre deux points.
 *
 * @param {Object} options
 * @param {string} options.mode - 'driving' | 'foot'
 * @param {number[]} options.from - [lat, lon] du point de départ
 * @param {number[]} options.to - [lat, lon] du point d'arrivée (centre de parcelle)
 * @returns {Promise<Object>} { found, distance_m, duration_s, geometry: LineString }
 */
export async function computeRoute({ mode, from, to }) {
  if (!isConfigured()) {
    throw new RoutingConfigError("Clé OpenRouteService manquante (OPENROUTE_KEY).");
  }

  const profile = MODES[mode];
  if (!profile) {
    throw new RoutingUpstreamError(`Mode de routage inconnu: ${mode}`);
  }

  // ORS expects [lon, lat] coordinates; we work in [lat, lon].
  const coordinates = [
    [from[1], from[0]],
    [to[1], to[0]],
  ];
  const url = buildUrl(profile);
  const cacheKey = `${profile}:${from[0]},${from[1]}:${to[0]},${to[1]}`;

  const payload = await request(cacheKey, () =>
    postJson(url, { coordinates, instructions: false })
  );

  if (!payload || payload.type !== "FeatureCollection" || !Array.isArray(payload.features)) {
    throw new RoutingUpstreamError("Réponse OpenRouteService inattendue.");
  }

  const feature = payload.features[0];
  if (!feature || feature.geometry?.type !== "LineString") {
    throw new RoutingNoRouteError("Aucun itinéraire trouvé entre ces deux points.");
  }

  const properties = feature.properties || {};
  const segments = properties.segments || [];
  let distanceM = 0;
  let durationS = 0;
  for (const segment of segments) {
    if (typeof segment.distance === "number") distanceM += segment.distance;
    if (typeof segment.duration === "number") durationS += segment.duration;
  }

  // Fallback on top-level summary when segments are absent.
  if (distanceM === 0 && typeof properties.summary?.distance === "number") {
    distanceM = properties.summary.distance;
    durationS = typeof properties.summary?.duration === "number" ? properties.summary.duration : 0;
  }

  return {
    found: true,
    mode,
    distance_m: Math.round(distanceM),
    duration_s: Math.round(durationS),
    geometry: feature.geometry,
  };
}

export const routingConfig = {
  baseUrl: BASE_URL,
  hasKey: Boolean(API_KEY),
  requestTimeoutMs: REQUEST_TIMEOUT_MS,
  cacheTtlMs: CACHE_TTL_MS,
};
