import { createContext, useContext } from 'react';

export const EMPTY_DOSSIER_COUNTS = {
  envoyees: 0,
  recues: 0,
  ventes: 0,
  demandes: 0,
  ventesAConfirmer: 0,
  ventesAConfirmerAujourdhui: 0,
  total: 0,
};

export const DossierCountsContext = createContext(null);

export function useDossierCounts() {
  const context = useContext(DossierCountsContext);

  if (!context) {
    throw new Error(
      'useDossierCounts doit être utilisé dans un DossierCountsProvider.'
    );
  }

  return context;
}

/** Demande à tous les compteurs de dossiers de se rafraîchir. */
export function refreshDossierCounts() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('dossiers-refresh'));
  }
}
