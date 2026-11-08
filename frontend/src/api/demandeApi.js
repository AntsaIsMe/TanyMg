import { requestData } from './client';

const buildQuery = ({
  statut,
  statuts,
  q,
  region,
  commune,
  role,
} = {}) => {
  const params = new URLSearchParams();
  if (statut) params.set('statut', statut);
  if (statuts) {
    for (const valeur of statuts) params.append('statuts', valeur);
  }
  if (q) params.set('q', q);
  if (region) params.set('region', region);
  if (commune) params.set('commune', commune);
  if (role) params.set('role', role);

  const query = params.toString();
  return query ? `?${query}` : '';
};

export const listDemandes = ({
  statut,
  statuts,
  q,
  region,
  commune,
  role,
  signal,
} = {}) =>
  requestData(`/api/demande${buildQuery({ statut, statuts, q, region, commune, role })}`, { signal });

export const getDemande = (id, signal) =>
  requestData(`/api/demande/${id}`, { signal });

export const createDemande = (payload) =>
  requestData('/api/demande', { method: 'POST', body: payload });

export const choisirCreneau = (id, numeroDisponibilite) =>
  requestData(`/api/demande/${id}/choisir`, {
    method: 'POST',
    body: { numero_disponibilite: numeroDisponibilite },
  });

export const contreProposer = (id, disponibilites) =>
  requestData(`/api/demande/${id}/contre-proposition`, {
    method: 'POST',
    body: { disponibilites },
  });

export const refuserDemande = (id, motif) =>
  requestData(`/api/demande/${id}/refuser`, {
    method: 'POST',
    body: { motif },
  });

export const annulerDemande = (id) =>
  requestData(`/api/demande/${id}/annuler`, { method: 'POST' });

export const planifierDemande = (id, { debut, fin, point_rdv }) =>
  requestData(`/api/demande/${id}/planifier`, {
    method: 'POST',
    body: { debut, fin, point_rdv: point_rdv || undefined },
  });

export const confirmerVente = (id, prixConvenu) =>
  requestData(`/api/demande/${id}/confirmer-vente`, {
    method: 'POST',
    body:
      prixConvenu === undefined || prixConvenu === ''
        ? {}
        : { prix_convenu: prixConvenu },
  });
