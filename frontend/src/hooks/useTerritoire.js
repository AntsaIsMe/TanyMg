import { useCallback, useEffect, useState } from 'react';
import {
  listCommunes,
  listFokontany,
  listRegions,
} from '../services/territoireService';

const INITIAL_STATE = { data: [], error: null, key: null };

const useAreaList = (load, requestKey, errorMessage) => {
  const [state, setState] = useState(INITIAL_STATE);
  const loading = state.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    load(controller.signal)
      .then((data) => {
        if (!active) return;
        setState({ data, error: null, key: requestKey });
      })
      .catch((error) => {
        if (!active || error.name === 'AbortError') return;
        setState({ data: [], error: errorMessage, key: requestKey });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [load, requestKey, errorMessage]);

  return {
    data: loading ? [] : state.data,
    loading,
    error: loading ? null : state.error,
  };
};

/**
 * Charge les zones administratives des filtres. Les communes et les fokontany
 * se resserrent quand la zone parente est choisie.
 *
 * @param {{regionCode?: string, communeCode?: string}} [options]
 */
export const useTerritoire = ({ regionCode = '', communeCode = '' } = {}) => {
  const loadCommunes = useCallback(
    (signal) => listCommunes(signal, { regionCode }),
    [regionCode]
  );
  const loadFokontany = useCallback(
    (signal) => listFokontany(signal, { regionCode, communeCode }),
    [regionCode, communeCode]
  );

  const regions = useAreaList(
    listRegions,
    'regions',
    'Impossible de charger les régions.'
  );
  const communes = useAreaList(
    loadCommunes,
    `communes|${regionCode}`,
    'Impossible de charger les communes.'
  );
  const fokontany = useAreaList(
    loadFokontany,
    `fokontany|${regionCode}|${communeCode}`,
    'Impossible de charger les fokontany.'
  );

  return { regions, communes, fokontany };
};
