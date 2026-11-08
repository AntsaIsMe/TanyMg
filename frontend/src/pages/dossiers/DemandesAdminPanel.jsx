import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listDemandes } from '../../api/demandeApi';
import { useAuth } from '../../auth/authContext';
import FormAlert from '../../components/auth/FormAlert';
import DossierFiltres from '../../components/dossiers/DossierFiltres';
import { CARD, SECONDARY_BUTTON } from '../profile/profileStyles';
import StatutDemandeBadge from '../../components/demande/StatutDemandeBadge';
import { STATUTS_DEMANDE } from '../../utils/demandeStatut';
import {
  formatDateTime,
  formatRendezVous,
} from '../../utils/demandeDates';
import { useTerritoire } from '../../hooks/useTerritoire';

/** Statuts dont la demande attend une action de l'administrateur, par defaut. */
const STATUTS_A_TRAITER = ['a_planifier_admin'];

export default function DemandesAdminPanel() {
  const { compte } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [selectedStatuts, setSelectedStatuts] = useState([]);
  const [region, setRegion] = useState('');
  const [commune, setCommune] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const statutsOptions = useMemo(
    () =>
      STATUTS_DEMANDE.map((item) => ({
        value: item.code,
        label: item.libelle,
      })),
    []
  );

  const territoire = useTerritoire({
    regionCode: region,
    communeCode: commune,
    enabled: filtersOpen,
  });

  const hasSearchOrFilters = useMemo(
    () =>
      Boolean(q) ||
      selectedStatuts.length > 0 ||
      Boolean(region) ||
      Boolean(commune),
    [q, selectedStatuts.length, region, commune]
  );

  const statutsParam = useMemo(() => {
    if (selectedStatuts.length > 0) return selectedStatuts;
    if (q) return [];
    return STATUTS_A_TRAITER;
  }, [selectedStatuts, q]);

  const debounceRef = useRef(null);

  useEffect(() => {
    if (compte?.code_role !== 'ADMIN') return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      try {
        const data = await listDemandes({
          statuts: statutsParam,
          q: q || undefined,
          region: region || undefined,
          commune: commune || undefined,
          signal: controller.signal,
        });
        if (active) setDemandes(data);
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
  }, [compte?.code_role, statutsParam, q, region, commune]);

  useEffect(() => {
    if (compte?.code_role !== 'ADMIN') return undefined;

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setQ(searchInput);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [searchInput, compte?.code_role]);

  const handleStatutToggle = (value) => {
    setError('');
    setSelectedStatuts((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  };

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
    setSelectedStatuts([]);
    setRegion('');
    setCommune('');
    setError('');
  };

  return (
    <div>
      <p className="text-sm text-gray-600">
        Suivez les demandes de visite et d'achat de la plateforme.
      </p>

      <DossierFiltres
        statuts={statutsOptions}
        selectedStatuts={selectedStatuts}
        onStatutToggle={handleStatutToggle}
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
      />


      <div className="mt-4">
        <FormAlert>{error}</FormAlert>
      </div>

      {loading && (
        <p className="mt-4 text-sm text-gray-600" aria-live="polite">
          Chargement des demandes…
        </p>
      )}

      {!loading && demandes.length === 0 && (
        <section className={`${CARD} mt-5`}>
          <p className="text-sm text-gray-700">
            {hasSearchOrFilters
              ? 'Aucune demande ne correspond à votre recherche.'
              : "Aucune demande n'attend votre action pour le moment."}
          </p>
        </section>
      )}

      {!loading && demandes.length > 0 && (
        <p className="mt-4 text-sm text-gray-600">
          {demandes.length} demande{demandes.length > 1 ? 's' : ''} affichée
          {demandes.length > 1 ? 's' : ''}
        </p>
      )}

      {!loading && demandes.length > 0 && (
        <ul className="mt-3 space-y-3">
          {demandes.map((demande) => (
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
                      {demande.type_demande === 'achat' ? 'Achat' : 'Visite'} ·{' '}
                      {demande.acheteur.nom_compte} →{' '}
                      {demande.vendeur.nom_compte}
                    </p>
                  </div>
                  <StatutDemandeBadge
                    statut={demande.statut}
                    className="self-start"
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                  <span>
                    Créée le {formatDateTime(demande.created_at_demande)}
                  </span>
                  {demande.rendez_vous && (
                    <span>RDV : {formatRendezVous(demande.rendez_vous)}</span>
                  )}
                </div>

                <Link
                  to={`/demandes/${demande.numero_demande}`}
                  className={`${SECONDARY_BUTTON} mt-3`}
                >
                  Ouvrir la demande
                </Link>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
