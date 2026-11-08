import { requestBlob, requestData, requestJson } from './client';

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

export const listVentes = async ({ statut } = {}) => {
  const params = new URLSearchParams();
  if (statut) params.set('statut', statut);
  const query = params.toString();
  return requestData(`${BASE}${query ? `?${query}` : ''}`);
};

export const getVenteDetail = async (id) => {
  return requestData(`${BASE}/${id}`);
};

export const listVenteGeometres = async () => {
  return requestData(`${BASE}/geometres`);
};

export const assignVenteGeometre = async (id, numeroGeometre) => {
  return requestData(`${BASE}/${id}/geometre`, {
    method: 'PATCH',
    body: { numero_geometre: numeroGeometre },
  });
};

export const getVenteDocumentBlob = async (id, type) => {
  return requestBlob(`${BASE}/${id}/documents/${encodeURIComponent(type)}`);
};
