import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  listVentes,
  listVenteGeometres,
  assignVenteGeometre,
} from '../../api/venteApi';
import { useAuth } from '../../auth/authContext';
import FormAlert from '../../components/auth/FormAlert';
import { INPUT_BASE } from '../../components/auth/formStyles';
import { refreshDossierCounts } from '../../components/dossiers/dossierCountsContext';
import DossierFiltres from '../../components/dossiers/DossierFiltres';
import { CARD, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../profile/profileStyles';
import StatutVenteBadge from '../../components/vente/StatutVenteBadge';
import {
  STATUTS_VENTE,
  STATUTS_VENTE_AFFECTABLES,
} from '../../constants/vente';
import { useTerritoire } from '../../hooks/useTerritoire';
import { formatDateTime } from '../../utils/demandeDates';

/** Statuts dont le dossier attend une action de l'administrateur, par defaut. */
const STATUTS_A_TRAITER = ['en_attente', 'leve_recu'];

export default function VentesAdminPanel() {
  const { compte } = useAuth();
  const [ventes, setVentes] = useState([]);
  const [geometres, setGeometres] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [selectedStatuts, setSelectedStatuts] = useState([]);
  const [region, setRegion] = useState('');
  const [commune, setCommune] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [assigningVenteId, setAssigningVenteId] = useState(null);
  const [selectedGeometre, setSelectedGeometre] = useState('');
  const [assignError, setAssignError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const statutsOptions = useMemo(
    () =>
      STATUTS_VENTE.map((item) => ({
        value: item.value,
        label: item.label,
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
        const data = await listVentes({
          statuts: statutsParam,
          q: q || undefined,
          region: region || undefined,
          commune: commune || undefined,
          signal: controller.signal,
        });
        if (active) {
          setVentes(data);
          setError('');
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
  }, [compte?.code_role, statutsParam, q, region, commune]);

  useEffect(() => {
    if (compte?.code_role !== 'ADMIN') return undefined;

    let active = true;

    const loadGeometres = async () => {
      try {
        const data = await listVenteGeometres();
        if (active) setGeometres(data);
      } catch {
        // Les geometres sont optionnels pour l'affichage de la liste.
      }
    };

    loadGeometres();
    return () => {
      active = false;
    };
  }, [compte?.code_role]);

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

  const handleAssign = async (numeroVente) => {
    setAssigningVenteId(numeroVente);
    setAssignError('');
    try {
      const detail = await assignVenteGeometre(
        numeroVente,
        selectedGeometre || undefined
      );
      setAssigningVenteId(null);
      setSelectedGeometre('');
      setVentes((current) =>
        current.map((vente) =>
          vente.numero_vente === numeroVente ? { ...detail } : vente
        )
      );
      refreshDossierCounts();
    } catch (err) {
      setAssignError(err.message || 'Affectation impossible.');
      setAssigningVenteId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-sm text-gray-600">
          Examinez les dossiers de vente, envoyez un géomètre ou ouvrez le dossier
          pour prendre une décision.
        </p>
      </div>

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
          Chargement des dossiers…
        </p>
      )}

      {!loading && ventes.length === 0 && (
        <section className={`${CARD} mt-5`}>
          <p className="text-sm text-gray-700">
            {hasSearchOrFilters
              ? 'Aucun dossier ne correspond à votre recherche.'
              : "Aucun dossier n'attend votre action pour le moment."}
          </p>
        </section>
      )}

      {!loading && ventes.length > 0 && (
        <p className="mt-4 text-sm text-gray-600">
          {ventes.length} dossier{ventes.length > 1 ? 's' : ''} affiché
          {ventes.length > 1 ? 's' : ''}
        </p>
      )}

      {!loading && ventes.length > 0 && (
        <ul className="mt-3 space-y-3">
          {ventes.map((vente) => (
            <li key={vente.numero_vente}>
              <article className={CARD}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Dossier n° {vente.numero_vente}
                    </p>
                    <h2 className="mt-1 text-base font-semibold text-primary-strong">
                      {vente.vendeur.nom_compte || vente.vendeur.numero_compte}
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                      {vente.localisation.region.nom} ·{' '}
                      {vente.localisation.commune.nom} ·{' '}
                      {vente.localisation.fokontany.nom}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      CIN {vente.vendeur.cin} · {vente.vendeur.qualite}
                    </p>
                  </div>
                  <StatutVenteBadge
                    statut={vente.statut}
                    className="self-start"
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                  <span>
                    Déposé le {formatDateTime(vente.created_at_vente)}
                  </span>
                  {vente.geometre && (
                    <span>Géomètre : {vente.geometre.nom_compte}</span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    to={`/vente/${vente.numero_vente}`}
                    className={`${SECONDARY_BUTTON}`}
                  >
                    Voir le dossier
                  </Link>
                  {!vente.geometre &&
                    STATUTS_VENTE_AFFECTABLES.has(vente.statut.code) && (
                      <div className="relative inline-block">
                        <button
                          type="button"
                          onClick={() => setAssigningVenteId(vente.numero_vente)}
                          disabled={assigningVenteId === vente.numero_vente}
                          className={PRIMARY_BUTTON}
                        >
                          {assigningVenteId === vente.numero_vente
                            ? 'Envoi…'
                            : 'Envoyer un géomètre'}
                        </button>
                        {assigningVenteId === vente.numero_vente && (
                          <div className="absolute top-full left-0 mt-2 w-64 rounded-lg border border-primary/15 bg-white shadow-lg z-[100]">
                            <div className="px-4 py-3 border-b border-primary/10">
                              <p className="text-sm font-semibold text-primary-strong">
                                Envoyer un géomètre
                              </p>
                            </div>
                            <div className="px-4 py-3 space-y-2">
                              <label className="block text-xs font-medium text-gray-700">
                                Géomètre
                              </label>
                              <select
                                value={selectedGeometre}
                                onChange={(event) =>
                                  setSelectedGeometre(event.target.value)
                                }
                                className={`${INPUT_BASE} border-primary/20 w-full`}
                              >
                                <option value="">Sélectionner…</option>
                                {geometres.map((geometre) => (
                                  <option
                                    key={geometre.numero_compte}
                                    value={geometre.numero_compte}
                                  >
                                    {geometre.nom_compte} (
                                    {geometre.telephone_compte})
                                  </option>
                                ))}
                              </select>
                              {geometres.length === 0 && (
                                <p className="text-xs text-gray-700">
                                  Aucun compte géomètre n'est disponible.
                                </p>
                              )}
                              {assignError && (
                                <p className="text-xs text-danger" role="alert">
                                  {assignError}
                                </p>
                              )}
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAssigningVenteId(null);
                                    setSelectedGeometre('');
                                    setAssignError('');
                                  }}
                                  className={SECONDARY_BUTTON}
                                >
                                  Annuler
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAssign(vente.numero_vente)}
                                  disabled={!selectedGeometre}
                                  className={PRIMARY_BUTTON}
                                >
                                  Confirmer
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
