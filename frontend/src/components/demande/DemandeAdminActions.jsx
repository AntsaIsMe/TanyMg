import { useState } from 'react';
import { annulerDemande, confirmerVente } from '../../api/demandeApi';
import { refreshDossierCounts } from '../dossiers/dossierCountsContext';
import FormAlert from '../auth/FormAlert';
import { INPUT_BASE } from '../auth/formStyles';
import {
  DANGER_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../../pages/profile/profileStyles';

/**
 * Actions d'administration sur une vente dont le créneau est confirmé.
 * Confirme la vente ou annule la demande et son rendez-vous.
 */
export default function DemandeAdminActions({ demande, onDone }) {
  const [mode, setMode] = useState(null);
  const [prixConvenu, setPrixConvenu] = useState(
    demande.parcelle?.prix_parcelle ?? ''
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const runAction = async (action, successMessage) => {
    setPending(true);
    setError('');
    setNotice('');

    try {
      const updated = await action();
      setNotice(successMessage);
      onDone?.(updated);
      refreshDossierCounts();
    } catch (actionError) {
      setError(actionError.message || 'Action impossible.');
    } finally {
      setPending(false);
    }
  };

  const handleConfirm = () =>
    runAction(async () => {
      const result = await confirmerVente(
        demande.numero_demande,
        prixConvenu
      );
      return result?.demande ?? result;
    }, 'Vente confirmée.');

  const handleCancel = () =>
    runAction(
      () => annulerDemande(demande.numero_demande),
      'Vente annulée.'
    );

  return (
    <div className="mt-4 space-y-3 border-t border-primary/10 pt-4">
      <FormAlert tone="success">{notice}</FormAlert>
      <FormAlert>{error}</FormAlert>

      {!mode && (
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('cancel');
              setError('');
            }}
            className={DANGER_BUTTON}
          >
            Annuler la vente
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('confirm');
              setError('');
            }}
            className={PRIMARY_BUTTON}
          >
            Confirmer la vente
          </button>
        </div>
      )}

      {mode === 'confirm' && (
        <div className="rounded-lg border border-primary/15 bg-white p-3">
          <label
            htmlFor={`prix-convenu-${demande.numero_demande}`}
            className="mb-1.5 block text-sm font-medium text-gray-900"
          >
            Prix convenu (Ar)
          </label>
          <input
            id={`prix-convenu-${demande.numero_demande}`}
            type="number"
            min="0"
            step="1000"
            value={prixConvenu}
            onChange={(event) => setPrixConvenu(event.target.value)}
            className={`${INPUT_BASE} border-primary/20`}
          />
          <p className="mt-1 text-xs text-gray-600">
            La parcelle deviendra indisponible et les autres demandes actives
            seront annulées.
          </p>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setMode(null)}
              disabled={pending}
              className={SECONDARY_BUTTON}
            >
              Retour
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={pending}
              className={PRIMARY_BUTTON}
            >
              {pending ? 'Confirmation…' : 'Confirmer la vente'}
            </button>
          </div>
        </div>
      )}

      {mode === 'cancel' && (
        <div className="rounded-lg border border-danger/20 bg-danger-soft p-3">
          <p className="text-sm font-medium text-gray-900">
            Annuler cette vente ?
          </p>
          <p className="mt-1 text-xs text-gray-700">
            La demande sera annulée et le rendez-vous supprimé.
          </p>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setMode(null)}
              disabled={pending}
              className={SECONDARY_BUTTON}
            >
              Non
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={pending}
              className={DANGER_BUTTON}
            >
              {pending ? 'Annulation…' : 'Oui, annuler'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
