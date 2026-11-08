import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listDemandes } from '../../api/demandeApi';
import { useAuth } from '../../auth/authContext';
import FormAlert from '../../components/auth/FormAlert';
import { INPUT_BASE } from '../../components/auth/formStyles';
import StatutDemandeBadge from '../../components/demande/StatutDemandeBadge';
import { CARD, SECONDARY_BUTTON } from '../profile/profileStyles';
import { STATUTS_DEMANDE } from '../../utils/demandeStatut';
import {
  formatDateTime,
  formatRendezVous,
} from '../../utils/demandeDates';

/** Statuts où la demande attend une action de l'administrateur. */
const STATUTS_ACTION_ADMIN = new Set(['a_planifier_admin']);

export default function DemandesAdminPanel() {
  const { compte } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [statut, setStatut] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (compte?.code_role !== 'ADMIN') return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await listDemandes({
          statut: statut || undefined,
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
  }, [compte?.code_role, statut]);

  const demandesAffichees = statut
    ? demandes
    : demandes.filter((demande) =>
        STATUTS_ACTION_ADMIN.has(demande.statut?.code)
      );

  return (
    <div>
      <p className="text-sm text-gray-600">
        Suivez les demandes de visite et d'achat de la plateforme.
      </p>

      <div className="mt-4 max-w-sm">
        <label
          htmlFor="filtre-statut"
          className="mb-1.5 block text-sm font-medium text-gray-800"
        >
          Filtrer par statut
        </label>
        <select
          id="filtre-statut"
          value={statut}
          onChange={(event) => {
            setStatut(event.target.value);
            setLoading(true);
            setError('');
          }}
          className={`${INPUT_BASE} border-primary/20`}
        >
          <option value="">Demandes à traiter</option>
          {STATUTS_DEMANDE.map((item) => (
            <option key={item.code} value={item.code}>
              {item.libelle}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-gray-500">
          Par défaut, seules les demandes qui attendent une action de votre part
          sont affichées. Choisissez un statut pour consulter les autres demandes.
        </p>
      </div>

      <div className="mt-4">
        <FormAlert>{error}</FormAlert>
      </div>

      {loading && (
        <p className="mt-4 text-sm text-gray-600" aria-live="polite">
          Chargement des demandes…
        </p>
      )}

      {!loading && demandesAffichees.length === 0 && (
        <section className={`${CARD} mt-5`}>
          <p className="text-sm text-gray-700">
            {statut
              ? 'Aucune demande ne correspond à ce filtre.'
              : "Aucune demande n'attend votre action pour le moment."}
          </p>
        </section>
      )}

      {!loading && demandesAffichees.length > 0 && (
        <ul className="mt-5 space-y-3">
          {demandesAffichees.map((demande) => (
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
