import { CalendarClock, Phone } from 'lucide-react';
import { formatPrice, formatSurface } from '../../utils/formatters';
import {
  formatDateTime,
  formatDisponibilite,
  formatRendezVous,
} from '../../utils/demandeDates';
import {
  isDemandeActive,
  libelleTypeDemande,
} from '../../utils/demandeStatut';
import { formatPhone } from '../../services/phoneService';
import FormAlert from '../auth/FormAlert';
import { SECONDARY_BUTTON } from '../../pages/profile/profileStyles';
import StatutDemandeBadge from './StatutDemandeBadge';

const RDV_STATUTS = {
  planifie: 'Planifié',
  effectue: 'Effectué',
  annule: 'Annulé',
  absent: 'Absent',
};

function CreneauItem({ creneau, canChoose, busy, onChoose }) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-primary/15 bg-white px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-900">
          {formatDisponibilite(creneau)}
        </p>
        <p className="text-xs text-gray-500">Proposé par {creneau.nom_compte}</p>
      </div>
      {canChoose && (
        <button
          type="button"
          onClick={() => onChoose(creneau)}
          disabled={busy}
          className={`${SECONDARY_BUTTON} w-full shrink-0 sm:w-auto`}
        >
          {busy ? 'Confirmation…' : 'Choisir ce créneau'}
        </button>
      )}
    </li>
  );
}

export default function DemandeDetails({
  demande,
  viewerRole,
  onChoose,
  choosingId,
  chooseNotice = '',
  chooseError = '',
}) {
  const acheteurSlots = demande.disponibilites.filter(
    (item) => item.auteur === 'acheteur'
  );
  const vendeurSlots = demande.disponibilites.filter(
    (item) => item.auteur === 'vendeur'
  );
  const canChoose =
    viewerRole === 'vendeur' &&
    isDemandeActive(demande) &&
    !demande.rendez_vous &&
    Boolean(onChoose);
  const contact = demande.contact_admin;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {demande.code_demande}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-primary-strong">
            Parcelle {demande.parcelle.numero_parcelle}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {libelleTypeDemande(demande.type_demande)} ·{' '}
            {formatSurface(demande.parcelle.superficie_calculee_parcelle)} ·{' '}
            {formatPrice(demande.parcelle.prix_parcelle)}
          </p>
        </div>
        <StatutDemandeBadge statut={demande.statut} className="self-start" />
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-gray-500">Acheteur</dt>
          <dd className="font-medium text-gray-900">{demande.acheteur.nom_compte}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Vendeur</dt>
          <dd className="font-medium text-gray-900">{demande.vendeur.nom_compte}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Demande créée le</dt>
          <dd className="font-medium text-gray-900">
            {formatDateTime(demande.created_at_demande)}
          </dd>
        </div>
        {isDemandeActive(demande) && demande.expire_at_demande && (
          <div>
            <dt className="text-gray-500">Expire le</dt>
            <dd className="font-medium text-gray-900">
              {formatDateTime(demande.expire_at_demande)}
            </dd>
          </div>
        )}
      </dl>

      {demande.message_demande && (
        <div className="rounded-lg border border-primary/10 bg-secondary/60 px-3 py-2">
          <p className="text-xs font-semibold text-gray-500">Message</p>
          <p className="mt-1 whitespace-pre-line text-sm text-gray-800">
            {demande.message_demande}
          </p>
        </div>
      )}

      <section aria-labelledby={`dispos-${demande.numero_demande}`}>
        <h3 id={`dispos-${demande.numero_demande}`} className="text-sm font-semibold text-gray-900">
          Créneaux proposés
        </h3>

        {demande.disponibilites.length === 0 && (
          <p className="mt-2 text-sm text-gray-600">Aucun créneau proposé.</p>
        )}

        {acheteurSlots.length > 0 && (
          <div className="mt-2">
            <p className="text-xs font-medium text-gray-500">Acheteur</p>
            <ul className="mt-1 space-y-2">
              {acheteurSlots.map((creneau) => (
                <CreneauItem
                  key={creneau.numero_disponibilite}
                  creneau={creneau}
                  canChoose={canChoose}
                  busy={choosingId === creneau.numero_disponibilite}
                  onChoose={onChoose}
                />
              ))}
            </ul>
          </div>
        )}

        {vendeurSlots.length > 0 && (
          <div className="mt-3">
            <p className="text-xs font-medium text-gray-500">Vendeur</p>
            <ul className="mt-1 space-y-2">
              {vendeurSlots.map((creneau) => (
                <CreneauItem
                  key={creneau.numero_disponibilite}
                  creneau={creneau}
                  canChoose={false}
                  busy={false}
                  onChoose={onChoose}
                />
              ))}
            </ul>
          </div>
        )}

        <FormAlert tone="success">{chooseNotice}</FormAlert>
        <FormAlert>{chooseError}</FormAlert>
      </section>

      {demande.rendez_vous && (
        <section className="rounded-lg border border-primary/20 bg-secondary px-4 py-3">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-primary-strong" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-primary-strong">Rendez-vous</h3>
          </div>
          <p className="mt-1 text-sm text-gray-800">
            {formatRendezVous(demande.rendez_vous)}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Statut :{' '}
            {RDV_STATUTS[demande.rendez_vous.statut_rdv] ||
              demande.rendez_vous.statut_rdv}
          </p>
        </section>
      )}

      {!demande.rendez_vous && demande.statut.code === 'a_planifier_admin' && (
        <p className="rounded-lg border border-primary/15 bg-secondary/60 px-3 py-2 text-sm text-gray-700">
          Aucun créneau commun. Un administrateur va planifier le rendez-vous.
        </p>
      )}

      <section className="rounded-lg border border-primary/10 px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">Conseiller TanyMG</h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-700">
          <span className="font-medium text-gray-900">
            {contact?.nom_compte || 'TanyMG'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-gray-500" aria-hidden="true" />
            {contact?.telephone_compte
              ? formatPhone(contact.telephone_compte)
              : 'Téléphone non communiqué'}
          </span>
        </div>
      </section>
    </div>
  );
}
