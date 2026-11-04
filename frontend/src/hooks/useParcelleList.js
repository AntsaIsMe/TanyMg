import { useCallback, useEffect, useState } from 'react';
import { listParcellePage } from '../services/parcelleService';

const INITIAL_STATE = {
  parcelles: [],
  meta: null,
};

const EMPTY_FILTERS = {};

/**
 * Charge une page de parcelles pour la vue liste. Aucun appel HTTP direct :
 * le hook délègue au service et expose un état prêt à consommer.
 *
 * @param {{page?: number, limit?: number, filters?: Object}} [options]
 */
export const useParcelleList = ({
  page = 1,
  limit = 10,
  filters = EMPTY_FILTERS,
} = {}) => {
  const [state, setState] = useState(INITIAL_STATE);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [resultKey, setResultKey] = useState(null);

  const requestKey = `${page}|${limit}|${JSON.stringify(filters)}|${reloadKey}`;
  const loading = resultKey !== requestKey;

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const load = async () => {
      try {
        const result = await listParcellePage(controller.signal, {
          page,
          limit,
          filters,
        });
        if (!active) return;

        setState({ parcelles: result.data, meta: result.meta });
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
  }, [requestKey, page, limit, filters]);

  return { ...state, loading, error, reload };
};
