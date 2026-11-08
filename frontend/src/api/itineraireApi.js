import { requestData } from './client';

/**
 * Calcule un itinéraire vers une parcelle.
 *
 * @param {Object} params
 * @param {string} params.from - 'lat,lon' du point de départ
 * @param {string} params.parcelle - numéro de la parcelle de destination
 * @param {string} [params.mode] - 'driving' | 'foot'
 * @param {AbortSignal} [params.signal]
 * @returns {Promise<Object>} { found, mode, distance_m, duration_s, geometry, destination, arrival, attribution }
 */
export const getItineraire = ({ from, parcelle, mode, signal }) => {
  const params = new URLSearchParams();
  params.set('from', from);
  params.set('parcelle', parcelle);
  if (mode) params.set('mode', mode);

  return requestData(`/api/itineraire?${params.toString()}`, { signal });
};
