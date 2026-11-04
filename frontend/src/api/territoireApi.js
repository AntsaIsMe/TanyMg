import { requestData } from './client';

const buildPath = (level, params = {}) => {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value) searchParams.set(key, value);
  }

  const query = searchParams.toString();
  return `/api/territoire/${level}${query ? `?${query}` : ''}`;
};

export const getRegions = (signal) =>
  requestData(buildPath('regions'), { signal });

export const getCommunes = (signal, { regionCode } = {}) =>
  requestData(buildPath('communes', { regionCode }), { signal });

export const getFokontany = (signal, { regionCode, communeCode } = {}) =>
  requestData(buildPath('fokontany', { regionCode, communeCode }), { signal });
