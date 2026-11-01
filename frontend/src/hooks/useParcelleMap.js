import { useCallback, useEffect, useState } from 'react';
import { loadParcelleMapData } from '../services/parcelleMapService';

const INITIAL_STATE = {
  parcelles: [],
  statuts: [],
  featureCollection: { type: 'FeatureCollection', features: [] },
  legend: [],
  total: 0,
  loading: true,
  error: null,
};

/**
 * Charge les données de la carte et expose un état prêt à consommer par les
 * composants. Aucun appel HTTP direct : le hook délègue au service.
 */
export const useParcelleMap = () => {
  const [state, setState] = useState(INITIAL_STATE);
  const [requestKey, setRequestKey] = useState(0);

  const reload = useCallback(() => {
    setState((previous) => ({ ...previous, loading: true, error: null }));
    setRequestKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const load = async () => {
      try {
        const data = await loadParcelleMapData({ signal: controller.signal });
        if (!active) return;

        setState({ ...data, loading: false, error: null });
      } catch (error) {
        if (!active || error.name === 'AbortError') return;

        setState((previous) => ({
          ...previous,
          loading: false,
          error:
            'Impossible de charger les parcelles. Vérifiez que l’API est démarrée.',
        }));
      }
    };

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestKey]);

  return { ...state, reload };
};
