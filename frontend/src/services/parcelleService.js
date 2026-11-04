import { getParcelles, getParcelleById, getParcelleList } from '../api/parcelleApi';

const isMultiPolygon = (geometry) =>
  geometry?.type === 'MultiPolygon' &&
  Array.isArray(geometry.coordinates) &&
  geometry.coordinates.length > 0;

/**
 * Retrieves parcels that are valid for map display.
 * Filters out parcels with missing or invalid geometries.
 *
 * @param {AbortSignal} signal - Signal to abort the request.
 * @param {Object} [filters={}] - Filter criteria (region, commune, fokontany).
 * @returns {Promise<Array>} List of displayable parcels.
 */
export const listParcelles = async (signal, filters = {}) => {
  const parcelles = await getParcelles(signal, filters);
  return parcelles.filter((parcelle) => isMultiPolygon(parcelle.geom_parcelle));
};

/**
 * Retrieves one page of parcels for the list view. The API returns the
 * pagination metadata alongside the rows, so both are forwarded as-is.
 *
 * @param {AbortSignal} signal - Signal to abort the request.
 * @param {{page?: number, limit?: number, filters?: Object}} [options]
 * @returns {Promise<{data: Array, meta: Object}>} Rows and pagination metadata.
 */
export const listParcellePage = async (signal, options = {}) => {
  return await getParcelleList(signal, options);
};

/**
 * Retrieves a single parcel by its unique identifier.
 *
 * @param {string} id - The parcel identifier (numero_parcelle).
 * @param {AbortSignal} signal - Signal to abort the request.
 * @returns {Promise<Object>} The parcel details.
 */
export const getParcelle = async (id, signal) => {
  return await getParcelleById(id, signal);
};
