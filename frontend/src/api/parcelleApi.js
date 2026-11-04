import { requestData, requestPage } from './client';

const FILTER_KEYS = [
  'q',
  'region',
  'commune',
  'fokontany',
  'statut',
  'statut_juridique',
];

const appendFilters = (params, filters = {}) => {
  for (const key of FILTER_KEYS) {
    const value = typeof filters[key] === 'string' ? filters[key].trim() : '';
    if (value) params.set(key, value);
  }
};

const buildQuery = (filters) => {
  const params = new URLSearchParams();
  appendFilters(params, filters);

  const query = params.toString();
  return query ? `?${query}` : '';
};

export const getParcelles = (signal, filters) =>
  requestData(`/api/parcelle${buildQuery(filters)}`, { signal });

export const getParcelleList = (signal, { page = 1, limit = 10, filters } = {}) => {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  appendFilters(params, filters);

  return requestPage(`/api/parcelle/list?${params.toString()}`, { signal });
};

export const getParcelleById = (id, signal) =>
  requestData(`/api/parcelle/${id}`, { signal });
