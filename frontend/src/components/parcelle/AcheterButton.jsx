import { useState } from 'react';
import ReserverModal from '../demande/ReserverModal';

/**
 * Bouton "Acheter" d'une parcelle de la liste.
 * Ouvre directement le parcours de réservation (modal ReserverModal).
 * Visible uniquement pour un utilisateur connecté (USER, vérifié),
 * sur une parcelle disponible qui ne lui appartient pas.
 */
export default function AcheterButton({ parcelle, compte }) {
  const peutAcheter =
    compte &&
    compte.code_role === 'USER' &&
    compte.verifie === true &&
    parcelle.code_statut === 'disponible' &&
    parcelle.numero_compte !== compte.numero_compte;

  const [reserveOpen, setReserveOpen] = useState(false);

  if (!peutAcheter) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setReserveOpen(true)}
        className="inline-flex min-h-9 items-center justify-center rounded-lg border border-primary/20 bg-white px-3 py-1 text-xs sm:text-sm font-medium text-primary-strong transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        aria-label={`Acheter la parcelle ${parcelle.numero_parcelle}`}
      >
        Acheter
      </button>

      {reserveOpen && (
        <ReserverModal
          parcelle={parcelle}
          onClose={() => setReserveOpen(false)}
        />
      )}
    </>
  );
}
