/**
 * Controller for the routing endpoint.
 *
 * `GET /api/itineraire?from=<lat>,<lon>&parcelle=<numero>&mode=driving|foot`
 *
 * La destination est toujours le centre de la parcelle, recalculé côté
 * serveur depuis le polygone (`ST_PointOnSurface`). Le client ne fournit
 * jamais les coordonnées d'arrivée.
 *
 * Accessible à tous les rôles authentifiés (monté derrière `requireAuth`
 * par `backend/src/index.js`).
 */
import pool from "../config/db.js";
import {
  RoutingConfigError,
  RoutingNoRouteError,
  RoutingUpstreamBusyError,
  RoutingUpstreamError,
  ATTRIBUTION,
  computeRoute,
  MODES,
} from "../services/openRouteService.js";

const LAT_MIN = -90;
const LAT_MAX = 90;
const LON_MIN = -180;
const LON_MAX = 180;
const DEFAULT_MODE = "driving";

function sendRoutingError(res, error) {
  if (error instanceof RoutingConfigError) {
    console.error(error.message);
    return res.status(503).json({
      error: "Le service d'itinéraire n'est pas configuré côté serveur.",
    });
  }

  if (error instanceof RoutingUpstreamBusyError) {
    res.set("Retry-After", String(error.retryAfterSeconds));
    return res.status(429).json({ error: error.message });
  }

  if (error instanceof RoutingUpstreamError) {
    console.error(error.message);
    return res.status(502).json({ error: "Le service de routage est indisponible." });
  }

  if (error instanceof RoutingNoRouteError) {
    return res.status(200).json({
      message: "aucun itinéraire trouvé",
      data: { found: false },
    });
  }

  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

function parseFrom(raw) {
  if (!raw || typeof raw !== "string") return { error: "paramètre `from` requis (format lat,lon)" };

  const parts = raw.split(",");
  if (parts.length !== 2) {
    return { error: "paramètre `from` invalide (format attendu: lat,lon)" };
  }

  const lat = Number.parseFloat(parts[0].trim());
  const lon = Number.parseFloat(parts[1].trim());

  if (!Number.isFinite(lat) || lat < LAT_MIN || lat > LAT_MAX) {
    return { error: "latitude invalide (doit être comprise entre -90 et 90)" };
  }
  if (!Number.isFinite(lon) || lon < LON_MIN || lon > LON_MAX) {
    return { error: "longitude invalide (doit être comprise entre -180 et 180)" };
  }

  return { value: [lat, lon] };
}

function parseMode(raw) {
  const mode = raw === undefined || raw === "" ? DEFAULT_MODE : String(raw).toLowerCase();
  if (!(mode in MODES)) {
    return { error: `mode invalide (valeurs autorisées: ${Object.keys(MODES).join(", ")})` };
  }
  return { value: mode };
}

export const getAll = async (req, res) => {
  try {
    const fromParsed = parseFrom(req.query.from);
    if (fromParsed.error) return res.status(400).json({ error: fromParsed.error });

    const { parcelle } = req.query;
    if (!parcelle || typeof parcelle !== "string" || !parcelle.trim()) {
      return res.status(400).json({ error: "paramètre `parcelle` requis" });
    }

    const modeParsed = parseMode(req.query.mode);
    if (modeParsed.error) return res.status(400).json({ error: modeParsed.error });

    // Destination : centre de la parcelle, depuis le polygone (ST_PointOnSurface).
    const centreResult = await pool.query(
      `SELECT ST_Y(ST_PointOnSurface(geom_parcelle)) AS lat,
              ST_X(ST_PointOnSurface(geom_parcelle)) AS lon
       FROM parcelle
       WHERE numero_parcelle = $1
       LIMIT 1`,
      [parcelle.trim()]
    );

    if (centreResult.rows.length === 0) {
      return res.status(404).json({ error: "parcelle introuvable" });
    }

    const centreRow = centreResult.rows[0];
    const centreLat = Number(centreRow.lat);
    const centreLon = Number(centreRow.lon);
    if (!Number.isFinite(centreLat) || !Number.isFinite(centreLon)) {
      return res.status(500).json({ error: "impossible de calculer le centre de la parcelle" });
    }

    let route;
    try {
      route = await computeRoute({
        mode: modeParsed.value,
        from: fromParsed.value,
        to: [centreLat, centreLon],
      });
    } catch (error) {
      if (error instanceof RoutingNoRouteError) {
        // Pas une panne : le client dessine une ligne droite et la distance
        // à vol d'oiseau, il a donc besoin du centre de la parcelle.
        return res.status(200).json({
          message: "aucun itinéraire trouvé",
          data: {
            found: false,
            mode: modeParsed.value,
            destination: { lat: centreLat, lon: centreLon },
            attribution: ATTRIBUTION,
          },
        });
      }
      throw error;
    }

    return res.status(200).json({
      message: "itineraire fetched successfully",
      data: {
        found: true,
        mode: route.mode,
        distance_m: route.distance_m,
        duration_s: route.duration_s,
        geometry: route.geometry,
        destination: { lat: centreLat, lon: centreLon },
        arrival: route.geometry.coordinates[route.geometry.coordinates.length - 1]
          ? { lat: route.geometry.coordinates[route.geometry.coordinates.length - 1][1], lon: route.geometry.coordinates[route.geometry.coordinates.length - 1][0] }
          : { lat: centreLat, lon: centreLon },
        attribution: ATTRIBUTION,
      },
    });
  } catch (error) {
    return sendRoutingError(res, error);
  }
};
