import { useCallback, useEffect, useState } from 'react';
import { loadParcelleMapData } from '../services/parcelleMapService';

const INITIAL_STATE = {
  parcelles: [],
  statuts: [],
  featureCollection: { type: 'FeatureCollection', features: [] },
  legend: [],
  total: 0,
};

/**
 * Charge les données de la carte et expose un état prêt à consommer par les
 * composants. Aucun appel HTTP direct : le hook délègue au service.
 *
 * @param {Object} [filters] - Filtre administratif unique (region, commune ou fokontany).
 */
export const useParcelleMap = (filters = {}) => {
  const { region = '', commune = '', fokontany = '' } = filters;
  const [state, setState] = useState(INITIAL_STATE);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [resultKey, setResultKey] = useState(null);

  const requestKey = `${region}|${commune}|${fokontany}|${reloadKey}`;
  const loading = resultKey !== requestKey;

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const load = async () => {
      try {
        const data = await loadParcelleMapData({
          signal: controller.signal,
          filters: { region, commune, fokontany },
        });
        if (!active) return;

        setState(data);
        setError(null);
        setResultKey(requestKey);
      } catch (loadError) {
        if (!active || loadError.name === 'AbortError') return;

        setError(
          'Impossible de charger les parcelles. Vérifiez que l’API est démarrée.'
        );
        setResultKey(requestKey);
      }
    };

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestKey, region, commune, fokontany]);

  return { ...state, loading, error, reload };
};
