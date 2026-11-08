import { useState } from 'react';
import {
  assignVenteGeometre,
  getVenteDetail,
  updateVenteStatut,
} from '../../../api/venteApi';
import FormAlert from '../../auth/FormAlert';
import {
  DANGER_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../../../pages/profile/profileStyles';
import VenteRefusForm from './VenteRefusForm';
import VenteSection from './VenteSection';

export default function VenteDecisionSection({
  vente,
  geometres,
  onUpdated,
}) {
  const statutCode = vente.statut?.code ?? '';
  const isPending = statutCode === 'en_attente';
  const isLeveRecu = statutCode === 'leve_recu';

  const [decisionOpen, setDecisionOpen] = useState(false);
  const [decisionMotif, setDecisionMotif] = useState('');
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionError, setDecisionError] = useState('');

  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedGeometre, setSelectedGeometre] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignError, setAssignError] = useState('');

  if (!isPending && !isLeveRecu) return null;

  const refreshVente = async () => {
    const refreshed = await getVenteDetail(vente.numero_vente);
    onUpdated(refreshed);
  };

  const handleDecision = async (statut) => {
    setDecisionError('');

    if (statut === 'refusee' && !decisionMotif.trim()) {
      setDecisionError('Indiquez le motif du refus.');
      return;
    }

    setDecisionLoading(true);
    try {
      await updateVenteStatut(
        vente.numero_vente,
        statut,
        statut === 'refusee' ? decisionMotif.trim() : null
      );
      setDecisionOpen(false);
      setDecisionMotif('');
      await refreshVente();
    } catch (decisionFailure) {
      setDecisionError(
        decisionFailure.message || "La décision n'a pas pu être enregistrée."
      );
    } finally {
      setDecisionLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedGeometre) {
      setAssignError('Sélectionnez un géomètre.');
      return;
    }

    setAssignLoading(true);
    setAssignError('');
    try {
      const detail = await assignVenteGeometre(
        vente.numero_vente,
        selectedGeometre
      );
      onUpdated(detail);
      setAssignOpen(false);
      setSelectedGeometre('');
    } catch (assignFailure) {
      setAssignError(assignFailure.message || "L'affectation a échoué.");
    } finally {
      setAssignLoading(false);
    }
  };

  const cancelDecision = () => {
    setDecisionOpen(false);
    setDecisionMotif('');
    setDecisionError('');
  };

  return (
    <VenteSection
      title={
        isPending
          ? "Décision de l'administrateur"
          : 'Validation du levé'
      }
      className="mt-4"
    >
      <p className="text-sm text-gray-700">
        {isPending
          ? "Envoyez un géomètre pour lancer la vérification, ou refusez le dossier avec un motif."
          : "Vérifiez le polygone, la surface et les informations du géomètre, puis approuvez le dossier ou refusez-le avec un motif."}
      </p>

      <div className="mt-4 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => {
            setDecisionOpen((open) => !open);
            setAssignOpen(false);
            setDecisionError('');
          }}
          disabled={decisionLoading}
          className={DANGER_BUTTON}
        >
          Refuser
        </button>
        {isPending ? (
          <button
            type="button"
            onClick={() => {
              setAssignOpen((open) => !open);
              setDecisionOpen(false);
              setDecisionError('');
            }}
            className={PRIMARY_BUTTON}
          >
            Envoyer un géomètre
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleDecision('approuvee')}
            disabled={decisionLoading}
            className={PRIMARY_BUTTON}
          >
            {decisionLoading ? 'Approbation…' : 'Approuver le dossier'}
          </button>
        )}
      </div>

      {isPending && assignOpen && (
        <div className="mt-4 space-y-3 rounded-lg border border-primary/15 bg-white p-3">
          <div>
            <label
              htmlFor="geometre-select"
              className="mb-1.5 block text-sm font-medium text-gray-900"
            >
              Géomètre-expert
            </label>
            <select
              id="geometre-select"
              value={selectedGeometre}
              onChange={(event) => setSelectedGeometre(event.target.value)}
              className="w-full rounded-lg border border-primary/20 bg-bg px-3 py-2 text-sm text-gray-900 focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <option value="">Sélectionner un géomètre</option>
              {geometres.map((geometre) => (
                <option
                  key={geometre.numero_compte}
                  value={geometre.numero_compte}
                >
                  {geometre.nom_compte} ({geometre.telephone_compte})
                </option>
              ))}
            </select>
            {geometres.length === 0 && (
              <p className="mt-1 text-xs text-gray-700">
                Aucun compte géomètre n&apos;est disponible.
              </p>
            )}
          </div>

          {assignError && <FormAlert>{assignError}</FormAlert>}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAssign}
              disabled={assignLoading || !selectedGeometre}
              className={PRIMARY_BUTTON}
            >
              {assignLoading ? 'Envoi…' : "Confirmer l'envoi"}
            </button>
            <button
              type="button"
              onClick={() => {
                setAssignOpen(false);
                setSelectedGeometre('');
                setAssignError('');
              }}
              className={SECONDARY_BUTTON}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {decisionOpen && (
        <VenteRefusForm
          motif={decisionMotif}
          onMotifChange={setDecisionMotif}
          onSubmit={() => handleDecision('refusee')}
          onCancel={cancelDecision}
          loading={decisionLoading}
        />
      )}

      <FormAlert>{decisionError}</FormAlert>
    </VenteSection>
  );
}
