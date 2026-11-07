import { requestJson } from './client';

const BASE = '/api/vente';

export const previewTerrain = async (file) => {
  const body = new FormData();
  body.append('document_terrain', file);
  return requestJson(`${BASE}/preview`, { method: 'POST', body });
};

export const createVente = async (payload) => {
  return requestJson(BASE, { method: 'POST', body: payload });
};

export const getVentes = async ({ statut } = {}) => {
  const params = new URLSearchParams();
  if (statut) params.set('statut', statut);
  const query = params.toString();
  return requestJson(`${BASE}${query ? `?${query}` : ''}`);
};

export const getVente = async (id) => {
  return requestJson(`${BASE}/${id}`);
};
