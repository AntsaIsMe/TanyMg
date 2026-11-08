import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight, Send, X } from 'lucide-react';
import { createDemande } from '../../api/demandeApi';
import { formatPrice } from '../../utils/formatters';
import { formatDisponibiliteEntry } from '../../utils/demandeDates';
import { formatPhone } from '../../services/phoneService';
import FormAlert from '../auth/FormAlert';
import {
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../../pages/profile/profileStyles';
import DisponibilitePicker from './DisponibilitePicker';
import { libelleTypeDemande } from '../../utils/demandeStatut';

const STEPS = [
  { number: 1, label: 'Type' },
  { number: 2, label: 'Créneaux' },
  { number: 3, label: 'Confirmation' },
];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const TYPES = [
  {
    value: 'visite',
    label: 'Visiter le terrain',
    description: 'Proposez des créneaux pour une visite avant de décider.',
  },
  {
    value: 'achat',
    label: 'Acheter le terrain',
    description: "Proposez des créneaux pour discuter de l'achat.",
  },
];

export default function ReserverModal({ parcelle, initialType = 'visite', onClose, onCreated }) {
  const [step, setStep] = useState(1);
  const [type, setType] = useState(initialType === 'achat' ? 'achat' : 'visite');
  const [disponibilites, setDisponibilites] = useState([]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const panelRef = useRef(null);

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

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    try {
      const demande = await createDemande({
        numero_parcelle: parcelle.numero_parcelle,
        type_demande: type,
        message_demande: message.trim() || undefined,
        disponibilites,
      });
      setCreated(demande);
      onCreated?.(demande);
    } catch (submitError) {
      setError(submitError.message || "La demande n'a pas pu être envoyée.");
    } finally {
      setSubmitting(false);
    }
  };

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
        aria-labelledby="reserver-titre"
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-primary/20 bg-bg shadow-2xl sm:max-w-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-primary/10 bg-secondary px-4 py-3 sm:px-5 sm:py-4">
          <div>
            <h2 id="reserver-titre" className="text-lg font-bold text-primary-strong">
              Réserver la parcelle {parcelle.numero_parcelle}
            </h2>
            <p className="mt-0.5 text-sm text-gray-600">
              {formatPrice(parcelle.mainData?.price)} · {parcelle.mainData?.surface ? `${parcelle.mainData.surface} m²` : 'Surface non renseignée'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de réservation"
            className="cursor-pointer rounded-lg p-2 text-primary-strong transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary-strong"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {!created && (
          <ol className="flex items-center gap-2 border-b border-primary/10 px-4 py-3 sm:px-5" aria-label="Étapes de la demande">
            {STEPS.map((item, index) => {
              const active = step === item.number;
              const done = step > item.number;

              return (
                <li key={item.number} className="flex flex-1 items-center gap-2">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      active
                        ? 'bg-primary-strong text-white'
                        : done
                          ? 'bg-secondary text-primary-strong'
                          : 'bg-gray-100 text-gray-500'
                    }`}
                    aria-hidden="true"
                  >
                    {done ? '✓' : item.number}
                  </span>
                  <span
                    className={`text-xs font-medium sm:text-sm ${
                      active ? 'text-primary-strong' : 'text-gray-500'
                    }`}
                    aria-current={active ? 'step' : undefined}
                  >
                    {item.label}
                  </span>
                  {index < STEPS.length - 1 && (
                    <span className="hidden h-px flex-1 bg-primary/15 sm:block" aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </ol>
        )}

        <div className="px-4 py-4 sm:px-5 sm:py-5">
          {created ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-secondary p-4">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-primary-strong" aria-hidden="true" />
                <div>
                  <p role="status" className="font-semibold text-primary-strong">
                    Demande envoyée. En attente de l'approbation du vendeur.
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    Votre demande {created.code_demande} a bien été enregistrée.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-primary/15 p-4">
                <h3 className="text-sm font-semibold text-gray-900">Votre conseiller TanyMG</h3>
                <dl className="mt-2 space-y-1 text-sm text-gray-700">
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Nom</dt>
                    <dd className="text-right font-medium text-gray-900">
                      {created.contact_admin?.nom_compte || 'TanyMG'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Téléphone</dt>
                    <dd className="text-right font-medium text-gray-900">
                      {created.contact_admin?.telephone_compte
                        ? formatPhone(created.contact_admin.telephone_compte)
                        : 'Non communiqué'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/demandes/${created.numero_demande}`}
                  onClick={onClose}
                  className={PRIMARY_BUTTON}
                >
                  Suivre ma demande
                </Link>
                <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
                  Fermer
                </button>
              </div>
            </div>
          ) : (
            <>
              {step === 1 && (
                <div>
                  <p className="text-sm text-gray-700">
                    Que souhaitez-vous faire avec cette parcelle ?
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {TYPES.map((item) => (
                      <label
                        key={item.value}
                        className={`cursor-pointer rounded-xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-strong ${
                          type === item.value
                            ? 'border-primary-strong bg-secondary'
                            : 'border-primary/20 bg-white hover:bg-secondary/60'
                        }`}
                      >
                        <input
                          type="radio"
                          name="type-demande"
                          value={item.value}
                          checked={type === item.value}
                          onChange={() => setType(item.value)}
                          className="sr-only"
                        />
                        <span className="block text-sm font-semibold text-gray-900">
                          {item.label}
                        </span>
                        <span className="mt-1 block text-sm text-gray-600">
                          {item.description}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <DisponibilitePicker
                  value={disponibilites}
                  onChange={setDisponibilites}
                  disabled={submitting}
                />
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-primary/15 p-4">
                    <h3 className="text-sm font-semibold text-gray-900">Récapitulatif</h3>
                    <dl className="mt-2 space-y-1 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-gray-500">Parcelle</dt>
                        <dd className="text-right font-medium text-gray-900">
                          {parcelle.numero_parcelle}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-gray-500">Type</dt>
                        <dd className="text-right font-medium text-gray-900">
                          {libelleTypeDemande(type)}
                        </dd>
                      </div>
                    </dl>

                    <ul className="mt-3 space-y-1 border-t border-primary/10 pt-3 text-sm text-gray-700">
                      {disponibilites.map((entry, index) => (
                        <li key={`${entry.date}-${entry.heure_debut || 'jour'}-${index}`}>
                          {formatDisponibiliteEntry(entry)}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <label htmlFor="reserver-message" className="mb-1.5 block text-sm font-medium text-gray-800">
                      Message au vendeur (facultatif)
                    </label>
                    <textarea
                      id="reserver-message"
                      rows={3}
                      maxLength={2000}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Précisez votre projet ou une question."
                      className="w-full rounded-lg border border-primary/20 bg-bg px-4 py-3 text-base text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
                    />
                  </div>
                </div>
              )}

              <FormAlert>{error}</FormAlert>
            </>
          )}
        </div>

        {!created && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 px-4 py-3 sm:px-5">
            <div>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((current) => current - 1)}
                  className={SECONDARY_BUTTON}
                  disabled={submitting}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Retour
                </button>
              ) : (
                <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
                  Annuler
                </button>
              )}
            </div>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((current) => current + 1)}
                disabled={step === 2 && disponibilites.length === 0}
                className={PRIMARY_BUTTON}
              >
                Continuer
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                aria-busy={submitting}
                className={PRIMARY_BUTTON}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Envoi…' : 'Envoyer la demande'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
