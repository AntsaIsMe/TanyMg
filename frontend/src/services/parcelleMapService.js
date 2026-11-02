import {
  buildLegend,
  createEmptyFeatureCollection,
  toFeatureCollection,
} from './parcelleMapper';
import { listParcelles } from './parcelleService';
import { buildStatutMap, listStatuts } from './statutService';

/**
 * Cas d'usage de la carte : charge les parcelles et les statuts, puis les
 * compose en une FeatureCollection prête à afficher.
 *
 * Les parcelles sont indispensables ; les statuts sont optionnels. Si ces
 * derniers échouent, la carte reste utilisable avec une couleur neutre.
 */
export const loadParcelleMapData = async ({ signal, filters } = {}) => {
  const [parcellesResult, statutsResult] = await Promise.allSettled([
    listParcelles(signal, filters),
    listStatuts(signal),
  ]);

  if (parcellesResult.status === 'rejected') {
    throw parcellesResult.reason;
  }

  const parcelles = parcellesResult.value;
  const statuts =
    statutsResult.status === 'fulfilled' ? statutsResult.value : [];
  const statutMap = buildStatutMap(statuts);
  const featureCollection = parcelles.length
    ? toFeatureCollection(parcelles, statutMap)
    : createEmptyFeatureCollection();

  return {
    parcelles,
    statuts,
    featureCollection,
    legend: buildLegend(featureCollection),
    total: featureCollection.features.length,
  };
};
