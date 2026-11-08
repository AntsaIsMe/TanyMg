import { useState } from 'react';
import ReserverModal from '../demande/ReserverModal';
import VerificationRequiredModal from '../verification/VerificationRequiredModal';
import { estCompteVerifie } from '../../services/compteVerification';

/**
 * Bouton "Acheter" d'une parcelle de la liste.
 * Reste visible pour un compte non vérifié : le clic explique la vérification
 * requise au lieu de masquer l'action.
 */
export default function AcheterButton({ parcelle, compte }) {
  const peutAcheter =
    compte &&
    compte.code_role === 'USER' &&
    parcelle.code_statut === 'disponible' &&
    parcelle.numero_compte !== compte.numero_compte;

  const [reserveOpen, setReserveOpen] = useState(false);
  const [verificationOpen, setVerificationOpen] = useState(false);

  if (!peutAcheter) return null;

  const handleClick = () => {
    if (estCompteVerifie(compte)) {
      setReserveOpen(true);
    } else {
      setVerificationOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-primary/20 bg-white px-3 py-1 text-xs sm:text-sm font-medium text-primary-strong transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        aria-label={`Acheter la parcelle ${parcelle.numero_parcelle}`}
      >
        Acheter
      </button>

      {reserveOpen && (
        <ReserverModal
          parcelle={parcelle}
          initialType="achat"
          onClose={() => setReserveOpen(false)}
        />
      )}

      {verificationOpen && (
        <VerificationRequiredModal
          compte={compte}
          onClose={() => setVerificationOpen(false)}
        />
      )}
    </>
  );
}
