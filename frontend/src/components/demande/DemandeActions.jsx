import { useState } from 'react';
import {
  annulerDemande,
  confirmerVente,
  contreProposer,
  planifierDemande,
  refuserDemande,
} from '../../api/demandeApi';
import { isDemandeActive } from '../../utils/demandeStatut';
import { toLocalDateTimeInput } from '../../utils/demandeDates';
import FormAlert from '../auth/FormAlert';
import { INPUT_BASE } from '../auth/formStyles';
import {
  DANGER_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../../pages/profile/profileStyles';
import DisponibilitePicker from './DisponibilitePicker';

function inputToDate(value) {
  return value ? new Date(`${value}:00+03:00`) : null;
}

export default function DemandeActions({ demande, viewerRole, onUpdated }) {
  const active = isDemandeActive(demande);
  const rendezVous = demande.rendez_vous;

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);

  const [confirmCancel, setConfirmCancel] = useState(false);

  const [counterOpen, setCounterOpen] = useState(false);
  const [counterDispos, setCounterDispos] = useState([]);
  const [refuseOpen, setRefuseOpen] = useState(false);
  const [motif, setMotif] = useState('');

  const [debut, setDebut] = useState(() =>
    toLocalDateTimeInput(rendezVous?.debut_rdv)
  );
  const [fin, setFin] = useState(() => toLocalDateTimeInput(rendezVous?.fin_rdv));
  const [pointRdv, setPointRdv] = useState(rendezVous?.point_rdv || '');
  const [confirmSale, setConfirmSale] = useState(false);
  const [prixConvenu, setPrixConvenu] = useState(
    demande.parcelle.prix_parcelle ?? ''
  );

  const showBuyer = viewerRole === 'acheteur' && active;
  const showSeller = viewerRole === 'vendeur' && active && !rendezVous;
  const showAdmin = viewerRole === 'admin' && active;

  if (!showBuyer && !showSeller && !showAdmin && !notice && !error) {
    return null;
  }

  const runAction = async (key, action, successMessage) => {
    setPending(key);
    setError('');
    setNotice('');

    try {
      const updated = await action();
      onUpdated?.(updated);
      setNotice(successMessage);
      return updated;
    } catch (actionError) {
      setError(actionError.message || 'Action impossible.');
      return null;
    } finally {
      setPending(null);
    }
  };

  const handleCancel = async () => {
    const updated = await runAction(
      'annuler',
      () => annulerDemande(demande.numero_demande),
      'Demande annulée.'
    );
    if (updated) setConfirmCancel(false);
  };

  const handleCounter = async () => {
    if (counterDispos.length === 0) {
      setError('Ajoutez au moins un créneau.');
      return;
    }

    const updated = await runAction(
      'contre',
      () => contreProposer(demande.numero_demande, counterDispos),
      'On vous contactera ultérieurement.'
    );
    if (updated) {
      setCounterOpen(false);
      setCounterDispos([]);
    }
  };

  const handleRefuse = async () => {
    if (!motif.trim()) {
      setError('Indiquez le motif du refus.');
      return;
    }

    const updated = await runAction(
      'refuser',
      () => refuserDemande(demande.numero_demande, motif.trim()),
      'On vous contactera ultérieurement.'
    );
    if (updated) {
      setRefuseOpen(false);
      setMotif('');
    }
  };

  const handlePlanifier = async (event) => {
    event.preventDefault();
    setError('');

    if (!debut || !fin) {
      setError('Renseignez les heures de début et de fin.');
      return;
    }

    const debutDate = inputToDate(debut);
    const finDate = inputToDate(fin);
    if (!debutDate || !finDate || finDate <= debutDate) {
      setError("L'heure de fin doit suivre l'heure de début.");
      return;
    }
    if (finDate.getTime() <= Date.now()) {
      setError('Le rendez-vous ne peut pas être dans le passé.');
      return;
    }

    await runAction(
      'planifier',
      () =>
        planifierDemande(demande.numero_demande, {
          debut,
          fin,
          point_rdv: pointRdv.trim(),
        }),
      'Rendez-vous planifié.'
    );
  };

  const handleVente = async () => {
    const updated = await runAction(
      'vente',
      () =>
        confirmerVente(demande.numero_demande, prixConvenu).then(
          (result) => result?.demande ?? result
        ),
      'Vente confirmée.'
    );
    if (updated) setConfirmSale(false);
  };

  return (
    <div className="mt-5 space-y-4 border-t border-primary/10 pt-4">
      <FormAlert tone="success">{notice}</FormAlert>
      <FormAlert>{error}</FormAlert>

      {showBuyer && (
        <div>
          {confirmCancel ? (
            <div className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-3">
              <p className="text-sm font-medium text-gray-900">
                Confirmer l'annulation de cette demande ?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={pending === 'annuler'}
                  className={DANGER_BUTTON}
                >
                  {pending === 'annuler' ? 'Annulation…' : "Oui, annuler"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  disabled={pending === 'annuler'}
                  className={SECONDARY_BUTTON}
                >
                  Non
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className={SECONDARY_BUTTON}
            >
              Annuler la demande
            </button>
          )}
        </div>
      )}

      {showSeller && (
        <div className="space-y-4">
          {!counterOpen && !refuseOpen && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCounterOpen(true)}
                className={SECONDARY_BUTTON}
              >
                Aucun ne convient
              </button>
              <button
                type="button"
                onClick={() => setRefuseOpen(true)}
                className={`${SECONDARY_BUTTON} text-danger`}
              >
                Refuser la demande
              </button>
            </div>
          )}

          {counterOpen && (
            <div className="rounded-xl border border-primary/15 bg-secondary/40 p-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Proposer d'autres créneaux
              </h3>
              <div className="mt-3">
                <DisponibilitePicker
                  value={counterDispos}
                  onChange={setCounterDispos}
                  disabled={pending === 'contre'}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCounter}
                  disabled={pending === 'contre' || counterDispos.length === 0}
                  className={PRIMARY_BUTTON}
                >
                  {pending === 'contre' ? 'Envoi…' : 'Envoyer mes disponibilités'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCounterOpen(false);
                    setCounterDispos([]);
                    setError('');
                  }}
                  disabled={pending === 'contre'}
                  className={SECONDARY_BUTTON}
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          {refuseOpen && (
            <div className="rounded-xl border border-danger/20 bg-danger-soft p-4">
              <label htmlFor="motif-refus" className="block text-sm font-semibold text-gray-900">
                Motif du refus
              </label>
              <textarea
                id="motif-refus"
                rows={3}
                maxLength={2000}
                value={motif}
                onChange={(event) => setMotif(event.target.value)}
                className={`${INPUT_BASE} mt-2 border-danger/30`}
                placeholder="Expliquez pourquoi la demande ne peut pas aboutir."
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRefuse}
                  disabled={pending === 'refuser'}
                  className={DANGER_BUTTON}
                >
                  {pending === 'refuser' ? 'Refus…' : 'Refuser la demande'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRefuseOpen(false);
                    setMotif('');
                    setError('');
                  }}
                  disabled={pending === 'refuser'}
                  className={SECONDARY_BUTTON}
                >
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {showAdmin && (
        <div className="space-y-5">
          <form onSubmit={handlePlanifier} className="rounded-xl border border-primary/15 p-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Planifier le rendez-vous
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="rdv-debut" className="mb-1.5 block text-sm font-medium text-gray-800">
                  Début
                </label>
                <input
                  id="rdv-debut"
                  type="datetime-local"
                  value={debut}
                  onChange={(event) => setDebut(event.target.value)}
                  className={`${INPUT_BASE} border-primary/20`}
                />
              </div>
              <div>
                <label htmlFor="rdv-fin" className="mb-1.5 block text-sm font-medium text-gray-800">
                  Fin
                </label>
                <input
                  id="rdv-fin"
                  type="datetime-local"
                  value={fin}
                  onChange={(event) => setFin(event.target.value)}
                  className={`${INPUT_BASE} border-primary/20`}
                />
              </div>
            </div>
            <div className="mt-3">
              <label htmlFor="rdv-point" className="mb-1.5 block text-sm font-medium text-gray-800">
                Point de rendez-vous (facultatif)
              </label>
              <input
                id="rdv-point"
                type="text"
                maxLength={500}
                value={pointRdv}
                onChange={(event) => setPointRdv(event.target.value)}
                className={`${INPUT_BASE} border-primary/20`}
                placeholder="ex. Entrée principale du terrain"
              />
            </div>
            <button
              type="submit"
              disabled={pending === 'planifier'}
              className={`${PRIMARY_BUTTON} mt-3`}
            >
              {pending === 'planifier' ? 'Planification…' : 'Planifier'}
            </button>
          </form>

          {demande.type_demande === 'achat' &&
            demande.statut?.code !== 'creneau_confirme' && (
            <div className="rounded-xl border border-primary/15 p-4">
              <h3 className="text-sm font-semibold text-gray-900">Confirmer la vente</h3>
              <p className="mt-1 text-sm text-gray-600">
                La parcelle deviendra indisponible et les autres demandes actives
                seront annulées.
              </p>
              <div className="mt-3">
                <label htmlFor="prix-convenu" className="mb-1.5 block text-sm font-medium text-gray-800">
                  Prix convenu (Ar)
                </label>
                <input
                  id="prix-convenu"
                  type="number"
                  min="0"
                  step="1000"
                  value={prixConvenu}
                  onChange={(event) => setPrixConvenu(event.target.value)}
                  className={`${INPUT_BASE} border-primary/20`}
                />
              </div>

              {confirmSale ? (
                <div className="mt-3 rounded-lg border border-danger/20 bg-danger-soft px-3 py-3">
                  <p className="text-sm font-medium text-gray-900">
                    Confirmer définitivement la vente ?
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleVente}
                      disabled={pending === 'vente'}
                      className={DANGER_BUTTON}
                    >
                      {pending === 'vente' ? 'Confirmation…' : 'Confirmer la vente'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmSale(false)}
                      disabled={pending === 'vente'}
                      className={SECONDARY_BUTTON}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSale(true)}
                  className={`${PRIMARY_BUTTON} mt-3`}
                >
                  Confirmer la vente
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
