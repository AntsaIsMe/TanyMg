import { useEffect, useState } from 'react';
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
import {
  CARD,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../profile/profileStyles';
import StatutVenteBadge from '../../components/vente/StatutVenteBadge';
import {
  STATUTS_VENTE,
  STATUTS_VENTE_AFFECTABLES,
} from '../../constants/vente';
import { formatDateTime } from '../../utils/demandeDates';

/** Statuts où le dossier attend une décision de l'administrateur. */
const STATUTS_ACTION_ADMIN = new Set(['en_attente', 'leve_recu']);

export default function VentesAdminPanel() {
  const { compte } = useAuth();
  const [ventes, setVentes] = useState([]);
  const [geometres, setGeometres] = useState([]);
  const [statut, setStatut] = useState('');
  const [assigningVenteId, setAssigningVenteId] = useState(null);
  const [selectedGeometre, setSelectedGeometre] = useState('');
  const [assignError, setAssignError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (compte?.code_role !== 'ADMIN') return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await listVentes({
          statut: statut || undefined,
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

    const loadGeometres = async () => {
      try {
        const data = await listVenteGeometres();
        if (active) setGeometres(data);
      } catch {
        // Les geometres sont optionnels pour l'affichage de la liste.
      }
    };

    load();
    loadGeometres();
    return () => {
      active = false;
      controller.abort();
    };
  }, [compte?.code_role, statut]);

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

  const dossiersAffiches = statut
    ? ventes
    : ventes.filter((vente) =>
        STATUTS_ACTION_ADMIN.has(vente.statut?.code)
      );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-sm text-gray-600">
          Examinez les dossiers déposés, envoyez un géomètre ou ouvrez le dossier
          pour prendre une décision.
        </p>
      </div>

      <div className="mt-4 max-w-sm">
        <label
          htmlFor="filtre-statut-vente"
          className="mb-1.5 block text-sm font-medium text-gray-800"
        >
          Filtrer par statut
        </label>
        <select
          id="filtre-statut-vente"
          value={statut}
          onChange={(event) => {
            setStatut(event.target.value);
            setLoading(true);
            setError('');
          }}
          className={`${INPUT_BASE} border-primary/20`}
        >
          <option value="">Dossiers à traiter</option>
          {STATUTS_VENTE.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-gray-500">
          Par défaut, seuls les dossiers qui attendent une action de votre part
          sont affichés. Choisissez un statut pour consulter les autres dossiers.
        </p>
      </div>

      <div className="mt-4">
        <FormAlert>{error}</FormAlert>
      </div>

      {loading && (
        <p className="mt-4 text-sm text-gray-600" aria-live="polite">
          Chargement des dossiers…
        </p>
      )}

      {!loading && dossiersAffiches.length === 0 && (
        <section className={`${CARD} mt-5`}>
          <p className="text-sm text-gray-700">
            {statut
              ? 'Aucun dossier ne correspond à ce filtre.'
              : "Aucun dossier n'attend votre action pour le moment."}
          </p>
        </section>
      )}

      {!loading && dossiersAffiches.length > 0 && (
        <ul className="mt-5 space-y-3">
          {dossiersAffiches.map((vente) => (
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
                                  Aucun compte géomètre n&apos;est disponible.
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
