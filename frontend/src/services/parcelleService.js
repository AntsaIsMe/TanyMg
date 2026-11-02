import { getParcelles } from '../api/parcelleApi';

const isMultiPolygon = (geometry) =>
  geometry?.type === 'MultiPolygon' &&
  Array.isArray(geometry.coordinates) &&
  geometry.coordinates.length > 0;

/**
 * Retourne uniquement les parcelles affichables sur la carte.
 * Une géométrie absente ou invalide ne doit pas casser tout le rendu.
 */
export const listParcelles = async (signal, filters = {}) => {
  const parcelles = await getParcelles(signal, filters);
  return parcelles.filter((parcelle) => isMultiPolygon(parcelle.geom_parcelle));
};
