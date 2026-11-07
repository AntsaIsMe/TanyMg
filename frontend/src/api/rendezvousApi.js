import { requestData } from './client';

export const listRendezVous = (signal, { statut } = {}) => {
  const query = statut ? `?statut=${statut}` : '';
  return requestData(`/api/rendezvous${query}`, { signal });
};

export const updateRendezVous = (id, { debut, fin, point_rdv, statut_rdv }) =>
  requestData(`/api/rendezvous/${id}`, {
    method: 'PATCH',
    body: { debut, fin, point_rdv, statut_rdv },
  });
