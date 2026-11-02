import { requestData } from './client';

const buildPath = (endpoint, query, params = {}) => {
  const searchParams = new URLSearchParams({ q: query });

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  }

  return `/api/geocode/${endpoint}?${searchParams.toString()}`;
};

export const searchPlaces = (query, signal) =>
  requestData(buildPath('search', query), { signal });

export const getPlaceSuggestions = (query, { limit, signal } = {}) =>
  requestData(buildPath('suggestions', query, { limit }), { signal });
