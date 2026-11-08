/**
 * Service d'itinéraire vers une parcelle.
 *
 * Normalise la réponse de l'API, calcule le dernier tronçon (du point
 * routier le plus proche jusqu'au centre de la parcelle) et formate la
 * distance (km / m) et la durée (min / h min).
 *
 * Le dernier tronçon est une estimation à vol d'oiseau entre `arrival`
 * (dernier point du tracé) et `destination` (centre de la parcelle). Sa
 * durée à pied est estimée à 4,5 km/h et présentée comme telle.
 *
 * `distanceM` et `durationS` exposés à l'UI sont les totaux : trajet routier
 * plus dernier tronçon. Les valeurs propres au tracé restent disponibles
 * sous `routeDistanceM` et `routeDurationS`.
 */

const WALK_SPEED_KMH = 4.5;

/** Distance haversine entre deux points [lat, lon], en mètres. */
export const haversineMeters = ([lat1, lon1], [lat2, lon2]) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dPhi = toRad(lat2 - lat1);
  const dLambda = toRad(lon2 - lon1);
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

/** Durée à pied (secondes) pour une distance en mètres. */
export const walkDurationSeconds = (meters) => {
  const km = meters / 1000;
  const hours = km / WALK_SPEED_KMH;
  return Math.round(hours * 3600);
};

/**
 * Formate une distance en mètres.
 * Sous 1 km : mètres arrondis. Au-delà : km avec une décimale.
 */
export const formatDistance = (meters) => {
  if (!Number.isFinite(meters)) return '–';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
};

/**
 * Formate une durée en secondes.
 * Sous 1 heure : minutes. Au-delà : h min.
 */
export const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return '–';
  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
};

/**
 * Construit l'URL Google Maps pour un itinéraire.
 * travelmode : d (voiture) | w (marche).
 */
export const googleMapsUrl = ({ from, to, mode = 'driving' }) => {
  const [flat, flon] = from;
  const [tlat, tlon] = to;
  const travelmode = mode === 'foot' ? 'w' : 'd';
  return `https://www.google.com/maps/dir/?api=1&origin=${flat},${flon}&destination=${tlat},${tlon}&travelmode=${travelmode}`;
};

const buildLastLeg = (start, destination) => {
  const distanceM = haversineMeters(start, [destination.lat, destination.lon]);
  const durationS = walkDurationSeconds(distanceM);
  return {
    distanceM,
    distanceKm: distanceM / 1000,
    durationS,
    durationMin: Math.round(durationS / 60),
    from: { lat: start[0], lon: start[1] },
    to: destination,
  };
};

/**
 * Normalise la réponse API en un contrat utilisable par l'UI.
 *
 * @param {Object} data - réponse brute de l'API
 * @param {number[]} [from] - [lat, lon] du point de départ
 * @returns {Object} { found, mode, distanceKm, distanceM, durationMin, durationS, geometry, destination, arrival, lastLeg }
 */
export const normalizeItineraire = (data, from) => {
  const destination = data?.destination
    ? { lat: data.destination.lat, lon: data.destination.lon }
    : null;

  if (!data || !data.found) {
    // Aucune route : la distance affichée est celle à vol d'oiseau.
    const lastLeg = from && destination
      ? buildLastLeg(from, destination)
      : null;

    return {
      found: false,
      mode: data?.mode ?? 'driving',
      destination,
      arrival: null,
      geometry: null,
      distanceM: lastLeg?.distanceM ?? null,
      distanceKm: lastLeg?.distanceKm ?? null,
      durationS: lastLeg?.durationS ?? null,
      durationMin: lastLeg?.durationMin ?? null,
      lastLeg,
      attribution: data?.attribution,
    };
  }

  const geometry = data.geometry;
  // GeoJSON / Leaflet attendent [longitude, latitude] : on conserve l'ordre
  // de l'API pour le tracé, et on ne convertit que les points exposés à l'UI.
  const coordinates = geometry?.coordinates ?? [];
  const last = coordinates[coordinates.length - 1];
  const arrival = last ? { lat: last[1], lon: last[0] } : null;

  const routeDistanceM = Number.isFinite(data.distance_m) ? data.distance_m : 0;
  const routeDurationS = Number.isFinite(data.duration_s) ? data.duration_s : 0;

  const lastLeg = arrival && destination
    ? buildLastLeg([arrival.lat, arrival.lon], destination)
    : null;

  const distanceM = routeDistanceM + (lastLeg?.distanceM ?? 0);
  const durationS = routeDurationS + (lastLeg?.durationS ?? 0);

  return {
    found: true,
    mode: data.mode,
    distanceM,
    distanceKm: distanceM / 1000,
    durationS,
    durationMin: Math.round(durationS / 60),
    routeDistanceM,
    routeDurationS,
    geometry: { type: 'LineString', coordinates },
    destination,
    arrival,
    lastLeg,
    attribution: data.attribution,
  };
};
