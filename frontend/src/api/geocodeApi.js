import { requestJson } from './client';

const buildPath = (endpoint, query) =>
  `/api/geocode/${endpoint}?q=${encodeURIComponent(query)}`;

export const searchPlaces = (query, signal) =>
  requestJson(buildPath('search', query), { signal });

export const getPlaceSuggestions = (query, signal) =>
  requestJson(buildPath('suggestions', query), { signal });
