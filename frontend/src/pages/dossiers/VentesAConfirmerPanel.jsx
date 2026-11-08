import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listDemandes } from '../../api/demandeApi';
import { useAuth } from '../../auth/authContext';
import FormAlert from '../../components/auth/FormAlert';
import DemandeAdminActions from '../../components/demande/DemandeAdminActions';
import StatutDemandeBadge from '../../components/demande/StatutDemandeBadge';
import DossierFiltres from '../../components/dossiers/DossierFiltres';
import { refreshDossierCounts } from '../../components/dossiers/dossierCountsContext';
import {
  formatDateTime,
  formatRendezVous,
  isToday,
} from '../../utils/demandeDates';
import { formatPrice } from '../../utils/formatters';
import { useTerritoire } from '../../hooks/useTerritoire';
import { CARD, SECONDARY_BUTTON } from '../profile/profileStyles';

/**
 * Ventes dont le rendez-vous est confirmé et qui attendent la confirmation
 * ou l'annulation de l'administrateur.
 */
export default function VentesAConfirmerPanel() {
  const { compte } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('');
  const [commune, setCommune] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasSearchOrFilters = useMemo(
    () => Boolean(q) || Boolean(region) || Boolean(commune),
    [q, region, commune]
  );

  const territoire = useTerritoire({
    regionCode: region,
    communeCode: commune,
    enabled: filtersOpen,
  });

  const debounceRef = useRef(null);

  useEffect(() => {
    if (compte?.code_role !== 'ADMIN') return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await listDemandes({
          statuts: ['creneau_confirme'],
          q: q || undefined,
          region: region || undefined,
          commune: commune || undefined,
          signal: controller.signal,
        });
        if (active) {
          setDemandes(
            data.filter((demande) => demande.type_demande === 'achat')
          );
        }
      } catch (loadError) {
        if (active && loadError.name !== 'AbortError') {
          setError(loadError.message || 'Chargement impossible.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [compte?.code_role, q, region, commune]);

  useEffect(() => {
    if (compte?.code_role !== 'ADMIN') return undefined;

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setQ(searchInput), 300);
    return () => clearTimeout(debounceRef.current);
  }, [searchInput, compte?.code_role]);

  const handleZoneChange = (key, value) => {
    setError('');
    if (key === 'region') {
      setRegion(value);
      setCommune('');
    } else {
      setCommune(value);
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setQ('');
    setRegion('');
    setCommune('');
    setError('');
  };

  const handleDone = (updated) => {
    setDemandes((current) =>
      current.filter(
        (demande) => demande.numero_demande !== updated?.numero_demande
      )
    );
    refreshDossierCounts();
  };

  const aujourdhui = demandes.filter((demande) =>
    isToday(demande.rendez_vous?.debut_rdv)
  ).length;

  return (
    <div>
      <p className="text-sm text-gray-600">
        Les rendez-vous confirmés attendent la confirmation ou l&apos;annulation
        de la vente.
      </p>

      <DossierFiltres
        statuts={[]}
        selectedStatuts={[]}
        onStatutToggle={() => {}}
        region={region}
        commune={commune}
        territoire={territoire}
        onZoneChange={handleZoneChange}
        searchInput={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setError('');
        }}
        onReset={resetFilters}
        hasActiveFilters={hasSearchOrFilters}
        filtersOpen={filtersOpen}
        onToggleFilters={() => setFiltersOpen((open) => !open)}
        hint="La recherche reste limitée aux ventes dont le créneau est confirmé. Utilisez les filtres de zone pour affiner."
      />

      <div className="mt-4">
        <FormAlert>{error}</FormAlert>
      </div>

      {loading && (
        <p className="mt-4 text-sm text-gray-600" aria-live="polite">
          Chargement des ventes à confirmer…
        </p>
      )}

      {!loading && demandes.length === 0 && (
        <section className={`${CARD} mt-5`}>
          <p className="text-sm text-gray-700">
            {hasSearchOrFilters
              ? 'Aucune vente ne correspond à votre recherche.'
              : "Aucune vente n'attend de confirmation pour le moment."}
          </p>
        </section>
      )}

      {!loading && demandes.length > 0 && (
        <p className="mt-4 text-sm text-gray-600">
          {demandes.length} vente{demandes.length > 1 ? 's' : ''} à confirmer
          {aujourdhui > 0
            ? `, dont ${aujourdhui} aujourd'hui`
            : ''}
        </p>
      )}

      {!loading && demandes.length > 0 && (
        <ul className="mt-3 space-y-3">
          {demandes.map((demande) => {
            const rdvAujourdhui = isToday(demande.rendez_vous?.debut_rdv);

            return (
              <li key={demande.numero_demande}>
                <article className={CARD}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        {demande.code_demande}
                      </p>
                      <h2 className="mt-1 text-base font-semibold text-primary-strong">
                        Parcelle {demande.parcelle.numero_parcelle}
                      </h2>
                      <p className="mt-1 text-sm text-gray-600">
                        {demande.acheteur.nom_compte} →{' '}
                        {demande.vendeur.nom_compte}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2 self-start">
                      {rdvAujourdhui && (
                        <span className="rounded-full bg-primary-strong px-2 py-0.5 text-[11px] font-semibold text-white">
                          Aujourd&apos;hui
                        </span>
                      )}
                      <StatutDemandeBadge statut={demande.statut} />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                    <span>
                      Créée le {formatDateTime(demande.created_at_demande)}
                    </span>
                    <span>
                      Prix : {formatPrice(demande.parcelle.prix_parcelle)}
                    </span>
                    {demande.rendez_vous && (
                      <span>
                        RDV : {formatRendezVous(demande.rendez_vous)}
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/demandes/${demande.numero_demande}`}
                    className={`${SECONDARY_BUTTON} mt-3`}
                  >
                    Ouvrir la demande
                  </Link>

                  <DemandeAdminActions
                    demande={demande}
                    onDone={handleDone}
                  />
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
