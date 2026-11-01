import { getPlaceSuggestions, searchPlaces } from '../api/geocodeApi';

const toCoordinate = (value) => {
  const coordinate = Number.parseFloat(value);
  return Number.isFinite(coordinate) ? coordinate : null;
};

const toPlace = (item) => {
  const lat = toCoordinate(item?.lat);
  const lon = toCoordinate(item?.lon);

  if (lat === null || lon === null) return null;

  return {
    display_name: item.display_name ?? '',
    coords: [lat, lon],
  };
};

/**
 * Recherche un lieu unique. Retourne `null` si l'API ne renvoie aucun résultat
 * exploitable ; laisse remonter les erreurs HTTP au hook.
 */
export const searchPlace = async (query, signal) => {
  const places = await searchPlaces(query, signal);
  if (!Array.isArray(places)) return null;

  return places.map(toPlace).find(Boolean) ?? null;
};

/**
 * Retourne les suggestions normalisées, en ignorant les entrées invalides.
 */
export const listPlaceSuggestions = async (query, signal) => {
  const places = await getPlaceSuggestions(query, signal);
  if (!Array.isArray(places)) return [];

  return places.map(toPlace).filter(Boolean);
};
