import { useEffect, useState } from 'react';
import { listStatuts } from '../services/statutService';

const REQUEST_KEY = 'statuts';
const INITIAL_STATE = { data: [], error: null, key: null };

/**
 * Charge les statuts de vente pour le filtre de la liste.
 */
export const useStatuts = () => {
  const [state, setState] = useState(INITIAL_STATE);
  const loading = state.key !== REQUEST_KEY;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    listStatuts(controller.signal)
      .then((data) => {
        if (!active) return;
        setState({ data, error: null, key: REQUEST_KEY });
      })
      .catch((error) => {
        if (!active || error.name === 'AbortError') return;
        setState({
          data: [],
          error: 'Impossible de charger les statuts de vente.',
          key: REQUEST_KEY,
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return {
    data: loading ? [] : state.data,
    loading,
    error: loading ? null : state.error,
  };
};
