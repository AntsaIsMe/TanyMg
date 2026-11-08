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
 */

const WALK_SPEED_KMH = 4.5;

/** Distance haversine entre deux points [lat, lon], en mètres. */
export const haversineMeters = ([lat1, lon1], [lat2, lon2]) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);
  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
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
  if (!Number.isFinite(meters)) return '�?';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
};

/**
 * Formate une durée en secondes.
 * Sous 1 heure : minutes. Au-delà : h min.
 */
export const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return '�?';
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

/**
 * Normalise la réponse API en un contrat utilisable par l'UI.
 *
 * @param {Object} data - réponse brute de l'API
 * @param {number[]} [from] - [lat, lon] du point de départ (pour le dernier
 *   tronçon à vol d'oiseau quand aucune route n'est trouvée)
 * @returns {Object} { found, mode, distanceKm, distanceM, durationMin, durationS, geometry, destination, arrival, lastLeg }
 */
export const normalizeItineraire = (data, from) => {
  if (!data || !data.found) {
    const destination = data?.destination
      ? { lat: data.destination.lat, lon: data.destination.lon }
      : null;
    let lastLeg = null;
    if (from && destination) {
      const lastLegM = haversineMeters(from, [destination.lat, destination.lon]);
      lastLeg = {
        distanceM: lastLegM,
        distanceKm: lastLegM / 1000,
        durationS: walkDurationSeconds(lastLegM),
        durationMin: Math.round(walkDurationSeconds(lastLegM) / 60),
        from,
        to: destination,
      };
    }
    return {
      found: false,
      mode: data?.mode ?? 'driving',
      destination,
      arrival: null,
      geometry: null,
      distanceM: null,
      distanceKm: null,
      durationS: null,
      durationMin: null,
      lastLeg,
    };
  }

  const { geometry } = data;
  const coords =
    geometry?.coordinates?.map(([lon, lat]) => [lat, lon]) ?? [];
  const destination = data.destination
    ? { lat: data.destination.lat, lon: data.destination.lon }
    : null;
  const arrival =
    coords.length > 0 ? { lat: coords[coords.length - 1][0], lon: coords[coords.length - 1][1] } : null;

  const distanceM = Number.isFinite(data.distance_m) ? data.distance_m : 0;
  const durationS = Number.isFinite(data.duration_s) ? data.duration_s : 0;

  let lastLeg = null;
  if (arrival && destination) {
    const lastLegM = haversineMeters(
      [arrival.lat, arrival.lon],
      [destination.lat, destination.lon]
    );
    lastLeg = {
      distanceM: lastLegM,
      distanceKm: lastLegM / 1000,
      durationS: walkDurationSeconds(lastLegM),
      durationMin: Math.round(walkDurationSeconds(lastLegM) / 60),
      from: arrival,
      to: destination,
    };
  }

  return {
    found: true,
    mode: data.mode,
    distanceM,
    distanceKm: distanceM / 1000,
    durationS,
    durationMin: Math.round(durationS / 60),
    geometry: { type: 'LineString', coordinates: coords },
    destination,
    arrival,
    lastLeg,
    attribution: data.attribution,
  };
};
