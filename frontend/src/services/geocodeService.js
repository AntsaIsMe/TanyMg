import { getPlaceSuggestions, searchPlaces } from '../api/geocodeApi';

const toCoordinate = (value) => {
  const coordinate = Number.parseFloat(value);
  return Number.isFinite(coordinate) ? coordinate : null;
};

const toBbox = (bbox) => {
  if (!bbox) return null;

  const minLon = Number.parseFloat(bbox.minLon);
  const minLat = Number.parseFloat(bbox.minLat);
  const maxLon = Number.parseFloat(bbox.maxLon);
  const maxLat = Number.parseFloat(bbox.maxLat);

  if (
    !Number.isFinite(minLon) ||
    !Number.isFinite(minLat) ||
    !Number.isFinite(maxLon) ||
    !Number.isFinite(maxLat)
  ) {
    return null;
  }

  return { minLon, minLat, maxLon, maxLat };
};

// Nominatim returns [south, north, west, east].
const toBoundingBox = (boundingbox) => {
  if (!Array.isArray(boundingbox) || boundingbox.length !== 4) return null;

  const [minLat, maxLat, minLon, maxLon] = boundingbox.map(Number);

  if (
    !Number.isFinite(minLat) ||
    !Number.isFinite(maxLat) ||
    !Number.isFinite(minLon) ||
    !Number.isFinite(maxLon)
  ) {
    return null;
  }

  return { minLon, minLat, maxLon, maxLat };
};

const toPlace = (item, fallbackLevel = 'lieu') => {
  const lat = toCoordinate(item?.lat);
  const lon = toCoordinate(item?.lon);

  if (lat === null || lon === null) return null;

  return {
    level: item?.level ?? fallbackLevel,
    code: item?.code ?? '',
    name: item?.name ?? item?.display_name ?? '',
    display_name: item?.display_name ?? item?.name ?? '',
    coords: [lat, lon],
    bbox: toBbox(item?.bbox) ?? toBoundingBox(item?.boundingbox),
  };
};

const normalizeText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/**
 * Résout une saisie sur les suggestions locales : code exact d'abord, puis nom
 * exact unique. Un nom exact porté par plusieurs lieux reste ambigu.
 */
export const resolveLocalPlace = (suggestions, query) => {
  const needle = normalizeText(query);
  if (!needle) return { type: 'none' };

  const byCode = suggestions.find(
    (item) => item.code && normalizeText(item.code) === needle
  );
  if (byCode) return { type: 'match', place: byCode };

  const byName = suggestions.filter(
    (item) => normalizeText(item.name) === needle
  );
  if (byName.length === 1) return { type: 'match', place: byName[0] };
  if (byName.length > 1) return { type: 'ambiguous', places: byName };

  return { type: 'none' };
};

/**
 * Recherche un lieu unique. Retourne `null` si l'API ne renvoie aucun résultat
 * exploitable ; laisse remonter les erreurs HTTP au hook.
 */
export const searchPlace = async (query, signal) => {
  const places = await searchPlaces(query, signal);
  if (!Array.isArray(places)) return null;

  return places.map((item) => toPlace(item, 'lieu')).find(Boolean) ?? null;
};

/**
 * Retourne les suggestions normalisées, en ignorant les entrées invalides.
 */
export const listPlaceSuggestions = async (query, { limit, signal } = {}) => {
  const places = await getPlaceSuggestions(query, { limit, signal });
  if (!Array.isArray(places)) return [];

  return places.map((item) => toPlace(item)).filter(Boolean);
};
