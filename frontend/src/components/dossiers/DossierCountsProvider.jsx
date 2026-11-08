import { useCallback, useEffect, useMemo, useState } from 'react';
import { listDemandes } from '../../api/demandeApi';
import { listVentes } from '../../api/venteApi';
import { useAuth } from '../../auth/authContext';
import { isToday } from '../../utils/demandeDates';
import { STATUTS_ACTIFS } from '../../utils/demandeStatut';
import {
  DossierCountsContext,
  EMPTY_DOSSIER_COUNTS,
} from './dossierCountsContext';

const POLL_INTERVAL = 30_000;

/** Statuts où le vendeur doit encore répondre à la demande. */
const STATUTS_RECUS_A_TRAITER = new Set([
  'en_attente_vendeur',
  'contre_proposition',
]);

/** Statuts où un administrateur doit affecter un géomètre ou valider le levé. */
const STATUTS_VENTES_A_VALIDER = new Set(['en_attente', 'leve_recu']);

function compterActives(demandes) {
  return demandes.filter((demande) =>
    STATUTS_ACTIFS.includes(demande?.statut?.code)
  ).length;
}

export default function DossierCountsProvider({ children }) {
  const { compte } = useAuth();
  const role = compte?.code_role ?? null;
  const [counts, setCounts] = useState(EMPTY_DOSSIER_COUNTS);
  const [loading, setLoading] = useState(Boolean(role));

  const refresh = useCallback(
    async ({ signal } = {}) => {
      if (role === 'USER') {
        const [envoyees, recues] = await Promise.all([
          listDemandes({ role: 'acheteur', signal }),
          listDemandes({ role: 'vendeur', signal }),
        ]);

        const next = {
          ...EMPTY_DOSSIER_COUNTS,
          envoyees: compterActives(envoyees),
          recues: recues.filter((demande) =>
            STATUTS_RECUS_A_TRAITER.has(demande?.statut?.code)
          ).length,
        };
        next.total = next.recues;

        setCounts(next);
        return next;
      }

      if (role === 'ADMIN') {
        const [ventes, demandes] = await Promise.all([
          listVentes({ signal }),
          listDemandes({ signal }),
        ]);

        const ventesAConfirmer = demandes.filter(
          (demande) =>
            demande?.type_demande === 'achat' &&
            demande?.statut?.code === 'creneau_confirme'
        );

        const next = {
          ...EMPTY_DOSSIER_COUNTS,
          ventes: ventes.filter((vente) =>
            STATUTS_VENTES_A_VALIDER.has(vente?.statut?.code)
          ).length,
          demandes: demandes.filter(
            (demande) => demande?.statut?.code === 'a_planifier_admin'
          ).length,
          ventesAConfirmer: ventesAConfirmer.length,
          ventesAConfirmerAujourdhui: ventesAConfirmer.filter((demande) =>
            isToday(demande?.rendez_vous?.debut_rdv)
          ).length,
        };
        next.total = next.ventes + next.demandes + next.ventesAConfirmer;

        setCounts(next);
        return next;
      }

      if (role === 'GEOM') {
        const ventes = await listVentes({ signal });
        const next = {
          ...EMPTY_DOSSIER_COUNTS,
          ventes: ventes.length,
          total: ventes.length,
        };

        setCounts(next);
        return next;
      }

      setCounts(EMPTY_DOSSIER_COUNTS);
      return EMPTY_DOSSIER_COUNTS;
    },
    [role]
  );

  useEffect(() => {
    if (!role) return undefined;

    let active = true;
    let controller = new AbortController();

    const tick = async () => {
      try {
        await refresh({ signal: controller.signal });
      } catch (error) {
        if (!active || error.name === 'AbortError') return;
        setCounts(EMPTY_DOSSIER_COUNTS);
      } finally {
        if (active) setLoading(false);
      }
    };

    tick();

    const timer = setInterval(() => {
      controller.abort();
      controller = new AbortController();
      tick();
    }, POLL_INTERVAL);

    const onRefresh = () => {
      controller.abort();
      controller = new AbortController();
      tick();
    };

    window.addEventListener('dossiers-refresh', onRefresh);

    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('dossiers-refresh', onRefresh);
      controller.abort();
    };
  }, [role, refresh]);

  const value = useMemo(
    () =>
      role
        ? { ...counts, loading, refresh }
        : { ...EMPTY_DOSSIER_COUNTS, loading: false, refresh },
    [role, counts, loading, refresh]
  );

  return (
    <DossierCountsContext.Provider value={value}>
      {children}
    </DossierCountsContext.Provider>
  );
}
