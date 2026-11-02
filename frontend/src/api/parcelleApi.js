import { requestData } from './client';

const FILTER_KEYS = ['region', 'commune', 'fokontany'];

const buildQuery = (filters = {}) => {
  const params = new URLSearchParams();

  for (const key of FILTER_KEYS) {
    const value = filters[key];
    if (value) params.set(key, value);
  }

  const query = params.toString();
  return query ? `?${query}` : '';
};

export const getParcelles = (signal, filters) =>
  requestData(`/api/parcelle${buildQuery(filters)}`, { signal });

export const getParcelleById = (id, signal) =>
  requestData(`/api/parcelle/${id}`, { signal });
