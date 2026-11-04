import { useCallback, useEffect, useState } from 'react';
import {
  listCommunes,
  listFokontany,
  listRegions,
} from '../services/territoireService';

const INITIAL_STATE = { data: [], error: null, key: null };

const useAreaList = (load, requestKey, errorMessage, enabled) => {
  const [state, setState] = useState(INITIAL_STATE);
  const loading = enabled && state.key !== requestKey;

  useEffect(() => {
    if (!enabled) return undefined;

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
  }, [enabled, load, requestKey, errorMessage]);

  return {
    data: !enabled || loading ? [] : state.data,
    loading,
    error: !enabled || loading ? null : state.error,
  };
};

/**
 * Charge les zones administratives des filtres. Les communes et les fokontany
 * se resserrent quand la zone parente est choisie.
 *
 * @param {{regionCode?: string, communeCode?: string, enabled?: boolean}} [options]
 */
export const useTerritoire = ({
  regionCode = '',
  communeCode = '',
  enabled = true,
} = {}) => {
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
    'Impossible de charger les régions.',
    enabled
  );
  const communes = useAreaList(
    loadCommunes,
    `communes|${regionCode}`,
    'Impossible de charger les communes.',
    enabled
  );
  const fokontany = useAreaList(
    loadFokontany,
    `fokontany|${regionCode}|${communeCode}`,
    'Impossible de charger les fokontany.',
    enabled
  );

  return { regions, communes, fokontany };
};
