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

export const listVentes = async ({
  statut,
  statuts,
  q,
  region,
  commune,
  signal,
} = {}) => {
  const params = new URLSearchParams();
  if (statut) params.set('statut', statut);
  if (statuts) {
    for (const valeur of statuts) params.append('statuts', valeur);
  }
  if (q) params.set('q', q);
  if (region) params.set('region', region);
  if (commune) params.set('commune', commune);
  const query = params.toString();
  return requestData(`${BASE}${query ? `?${query}` : ''}`, { signal });
};

export const getVenteDetail = async (id, { signal } = {}) => {
  return requestData(`${BASE}/${id}`, { signal });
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

export const updateVenteStatut = async (id, statut, motif) => {
  return requestData(`${BASE}/${id}/statut`, {
    method: 'PATCH',
    body: { statut, motif },
  });
};

/**
 * Envoie le levé topographique du géomètre. La réponse contient aussi
 * `refus_automatique` quand le polygone chevauche des parcelles existantes.
 */
export const uploadVenteLeve = async (id, file) => {
  const body = new FormData();
  body.append('leve', file);
  return requestJson(`${BASE}/${id}/leve`, { method: 'POST', body });
};

export const getVenteDocumentBlob = async (id, type) => {
  return requestBlob(`${BASE}/${id}/documents/${encodeURIComponent(type)}`);
};
