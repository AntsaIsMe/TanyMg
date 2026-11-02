import { requestData } from './client';

const buildPath = (endpoint, query) =>
  `/api/geocode/${endpoint}?q=${encodeURIComponent(query)}`;

export const searchPlaces = (query, signal) =>
  requestData(buildPath('search', query), { signal });

export const getPlaceSuggestions = (query, signal) =>
  requestData(buildPath('suggestions', query), { signal });
