import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, ShieldAlert, X } from 'lucide-react';
import { verificationStatusOf } from '../../services/compteVerification';
import {
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../../pages/profile/profileStyles';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const CONTENT = {
  en_attente: {
    Icon: Clock3,
    title: 'Compte en attente de vérification',
    message:
      "Vos pièces d'identité sont en cours d'examen. Vous pourrez acheter ou visiter un terrain dès qu'un administrateur aura validé votre compte.",
  },
  refuse: {
    Icon: ShieldAlert,
    title: 'Vérification refusée',
    message:
      "Votre demande de vérification a été refusée. Renvoyez des pièces conformes pour acheter, réserver ou visiter un terrain.",
  },
  non_verifie: {
    Icon: ShieldAlert,
    title: 'Vérification requise',
    message:
      "Pour acheter, réserver ou visiter un terrain, vous devez d'abord vérifier votre identité.",
  },
};

export default function VerificationRequiredModal({ compte, onClose }) {
  const panelRef = useRef(null);
  const status = verificationStatusOf(compte);
  const { Icon, title, message } = CONTENT[status] ?? CONTENT.non_verifie;

  useEffect(() => {
    const node = panelRef.current;
    const previouslyFocused = document.activeElement;

    if (node) {
      const focusable = node.querySelectorAll(FOCUSABLE);
      if (focusable.length > 0) focusable[0].focus();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !node) return;

      const focusable = [...node.querySelectorAll(FOCUSABLE)];
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="verification-requise-titre"
        className="w-full rounded-t-2xl border border-primary/20 bg-bg p-5 shadow-2xl sm:max-w-md sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary-strong">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2
              id="verification-requise-titre"
              className="text-lg font-bold text-primary-strong"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le message de vérification"
            className="cursor-pointer rounded-lg p-2 text-primary-strong transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary-strong"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-gray-700">{message}</p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${SECONDARY_BUTTON} min-h-11`}>
            Fermer
          </button>
          <Link to="/profil" className={`${PRIMARY_BUTTON} min-h-11`}>
            {status === 'refuse' ? 'Renvoyer mes pièces' : 'Vérifier mon compte'}
          </Link>
        </div>
      </div>
    </div>
  );
}
