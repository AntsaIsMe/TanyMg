/**
 * Geocoding controller.
 *
 * `GET /api/geocode/search` is the only endpoint allowed to call Nominatim:
 * the public instance forbids autocompletion, so suggestions stay local
 * (PostGIS, see `GET /api/geocode/suggestions`).
 */
import {
  ATTRIBUTION,
  UpstreamBusyError,
  UpstreamError,
  searchNominatim,
} from "../services/nominatimClient.js";
import { AdminAreaError } from "../services/adminAreaResolver.js";

const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 20;
const MAX_QUERY_LENGTH = 200;
// Nominatim is over-fetched so that the exact PostGIS filter can still return
// `limit` results after discarding points outside the requested admin areas.
const MAX_UPSTREAM_LIMIT = 40;

function parseLimit(raw) {
  if (raw === undefined || raw === "") return { limit: DEFAULT_LIMIT };
  const limit = Number(raw);
  if (!Number.isInteger(limit) || limit < 1) {
    return { error: "limit must be a positive integer" };
  }
  return { limit: Math.min(limit, MAX_LIMIT) };
}

function parseQuery(raw, name) {
  if (raw === undefined) return { value: "" };
  if (typeof raw !== "string") return { error: `${name} must be a string` };
  const value = raw.trim();
  if (value.length > MAX_QUERY_LENGTH) {
    return { error: `${name} must be at most ${MAX_QUERY_LENGTH} characters` };
  }
  return { value };
}

function toPlace(item) {
  const lat = Number.parseFloat(item.lat);
  const lon = Number.parseFloat(item.lon);
  return {
    place_id: item.place_id,
    osm_type: item.osm_type,
    osm_id: item.osm_id,
    display_name: item.display_name,
    name: item.name ?? null,
    type: item.type ?? null,
    lat: Number.isFinite(lat) ? lat : null,
    lon: Number.isFinite(lon) ? lon : null,
    boundingbox: Array.isArray(item.boundingbox) ? item.boundingbox.map(Number) : null,
  };
}

/**
 * Maps the errors thrown by the services to the HTTP contract.
 */
export function sendGeocodeError(res, error) {
  if (error instanceof AdminAreaError) {
    return res.status(400).json({
      error: error.message,
      param: error.param,
      candidates: error.candidates,
    });
  }

  if (error instanceof UpstreamBusyError) {
    res.set("Retry-After", String(error.retryAfterSeconds));
    return res.status(429).json({ error: error.message });
  }

  if (error instanceof UpstreamError) {
    console.error(error.message);
    return res.status(502).json({ error: "Le service de géocodage est indisponible." });
  }

  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

export const search = async (req, res) => {
  const query = parseQuery(req.query.q, "q");
  if (query.error) return res.status(400).json({ error: query.error });
  if (!query.value) return res.status(400).json({ error: "q is required" });

  const limit = parseLimit(req.query.limit);
  if (limit.error) return res.status(400).json({ error: limit.error });

  try {
    const upstreamLimit = Math.min(limit.limit * 2, MAX_UPSTREAM_LIMIT);
    const results = await searchNominatim({ q: query.value, limit: upstreamLimit });
    const data = results.slice(0, limit.limit).map(toPlace);
    return res.status(200).json({
      message: "geocode results fetched successfully",
      data,
      attribution: ATTRIBUTION,
    });
  } catch (error) {
    return sendGeocodeError(res, error);
  }
};
