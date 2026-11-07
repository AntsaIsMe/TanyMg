/**
 * Formulaire d'inscription en carrousel, partagé par l'inscription publique et
 * l'inscription administrateur.
 *
 * Chaque étape est validée avant de passer à la suivante ; la dernière
 * soumet le formulaire. Seul l'admin a un rôle imposé : l'étape Profil y perd
 * le choix du profil mais garde les pièces d'identité.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { register, registerAdmin } from '../../api/authApi';
import { useSignupForm } from '../../hooks/useSignupForm';
import { formatPhone } from '../../services/phoneService';
import { SIGNUP_STEPS } from '../../services/signupService';
import FileField from './FileField';
import FormAlert from './FormAlert';
import FormField from './FormField';
import PasswordField from './PasswordField';
import RoleChoice from './RoleChoice';

const LAST_STEP_INDEX = SIGNUP_STEPS.length - 1;

const HEADINGS = {
  public: 'Créer un compte',
  admin: 'Créer un compte administrateur',
};

/**
 * @param {object} props
 * @param {'public'|'admin'} [props.variant] Flux d'inscription.
 * @param {string} [props.inviteToken] Jeton d'invitation (variante admin).
 * @param {(compte: object) => void} [props.onSuccess] Appelé après création.
 */
export default function SignupForm({
  variant = 'public',
  inviteToken = '',
  onSuccess,
}) {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const step = SIGNUP_STEPS[stepIndex];
  const isLastStep = stepIndex === LAST_STEP_INDEX;
  const isAdmin = variant === 'admin';
  const stepTitleRef = useRef(null);
  const hasMounted = useRef(false);

  const handleSuccess = useCallback(
    (compte) => {
      if (onSuccess) {
        onSuccess(compte);
        return;
      }

      navigate('/login', {
        replace: true,
        state: { notice: 'Votre compte est créé. Connectez-vous pour continuer.' },
      });
    },
    [navigate, onSuccess]
  );

  const extraFields = useMemo(
    () => (inviteToken ? { token: inviteToken } : {}),
    [inviteToken]
  );

  const { values, errors, submitError, submitting, setField, setFile, validateStep, handleSubmit } =
    useSignupForm({
      fixedRole: isAdmin ? 'ADMIN' : null,
      submit: isAdmin ? registerAdmin : register,
      extraFields,
      onSuccess: handleSuccess,
    });

  // Place le focus sur le titre de l'étape, sans le voler au premier rendu.
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    stepTitleRef.current?.focus();
  }, [stepIndex]);

  const goToNextStep = () => {
    if (validateStep(step.key)) {
      setStepIndex((current) => Math.min(current + 1, LAST_STEP_INDEX));
    }
  };

  const goToPreviousStep = () => {
    setStepIndex((current) => Math.max(current - 1, 0));
  };

  const handleFormSubmit = (event) => {
    if (isLastStep) {
      // Si une étape précédente n'est plus valide (retour arrière), on y ramène
      // l'utilisateur au lieu de lui montrer une erreur invisible.
      const firstInvalidStep = SIGNUP_STEPS.findIndex(
        (item) => !validateStep(item.key)
      );

      if (firstInvalidStep !== -1) {
        event.preventDefault();
        setStepIndex(firstInvalidStep);
        return;
      }

      handleSubmit(event);
      return;
    }

    event.preventDefault();
    goToNextStep();
  };

  return (
    <>
      <h1 className="text-3xl font-semibold text-primary-strong lg:text-4xl">
        {HEADINGS[variant]}
      </h1>

      <p aria-live="polite" className="mt-3 text-sm text-gray-600">
        Étape {stepIndex + 1} sur {SIGNUP_STEPS.length} · {step.title}
      </p>
      <div aria-hidden="true" className="mt-2 flex gap-1.5">
        {SIGNUP_STEPS.map((item, index) => (
          <span
            key={item.key}
            className={`h-1.5 flex-1 rounded-full ${
              index <= stepIndex ? 'bg-primary-strong' : 'bg-primary/20'
            }`}
          />
        ))}
      </div>

      <FormAlert>{submitError}</FormAlert>

      <form onSubmit={handleFormSubmit} noValidate className="mt-6">
        <div key={step.key} className="auth-step min-h-[19rem] space-y-5 sm:min-h-[21rem]">
          <h2
            ref={stepTitleRef}
            tabIndex={-1}
            className="rounded text-lg font-semibold text-primary-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-strong"
          >
            {step.title}
          </h2>

          {step.key === 'profil' && (
            <>
              {!isAdmin && (
                <RoleChoice
                  value={values.role}
                  onChange={(role) => setField('role', role)}
                  error={errors.role}
                />
              )}

              <fieldset className="space-y-4 border-t border-primary/15 pt-4">
                <legend className="text-sm font-medium text-gray-800">
                  Pièce d'identité
                </legend>
                <FileField
                  id="cinRecto"
                  label="Face"
                  file={values.cinRecto}
                  onChange={(file) => setFile('cinRecto', file)}
                  error={errors.cinRecto}
                />
                <FileField
                  id="cinVerso"
                  label="Dos"
                  file={values.cinVerso}
                  onChange={(file) => setFile('cinVerso', file)}
                  error={errors.cinVerso}
                />
              </fieldset>
            </>
          )}

          {step.key === 'identite' && (
            <>
              <FormField
                id="nom"
                label="Nom complet"
                required
                value={values.nom}
                onChange={(event) => setField('nom', event.target.value)}
                error={errors.nom}
                autoComplete="name"
                placeholder="Nom et prénoms"
                maxLength={100}
              />

              <FormField
                id="telephone"
                type="tel"
                inputMode="tel"
                label="Numéro de téléphone"
                required
                value={values.telephone}
                onChange={(event) =>
                  setField('telephone', formatPhone(event.target.value))
                }
                error={errors.telephone}
                autoComplete="tel-national"
                spellCheck={false}
                placeholder="034 12 345 67"
              />

              <FormField
                id="adresse"
                label="Adresse"
                value={values.adresse}
                onChange={(event) => setField('adresse', event.target.value)}
                error={errors.adresse}
                autoComplete="street-address"
                maxLength={255}
              />

              <FormField
                id="cinNumero"
                label="Numéro CIN"
                value={values.cinNumero}
                onChange={(event) => setField('cinNumero', event.target.value)}
                error={errors.cinNumero}
                placeholder="ex. 101 234 567 890"
                maxLength={20}
              />
            </>
          )}

          {step.key === 'compte' && (
            <>
              <PasswordField
                id="password"
                label="Mot de passe"
                required
                value={values.password}
                onChange={(event) => setField('password', event.target.value)}
                error={errors.password}
                autoComplete="new-password"
              />

              <PasswordField
                id="confirmPassword"
                label="Confirmer le mot de passe"
                required
                value={values.confirmPassword}
                onChange={(event) =>
                  setField('confirmPassword', event.target.value)
                }
                error={errors.confirmPassword}
                autoComplete="new-password"
              />
            </>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={goToPreviousStep}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary/30 px-4 py-3.5 text-base font-semibold text-primary-strong transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              Précédent
            </button>
          ) : (
            <span aria-hidden="true" />
          )}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary-strong px-4 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLastStep ? (
              <>
                {submitting ? 'Création du compte…' : 'Créer mon compte'}
                <Check className="h-5 w-5" aria-hidden="true" />
              </>
            ) : (
              <>
                Suivant
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Déjà un compte ?{' '}
        <Link
          to="/login"
          className="rounded font-medium text-primary-strong underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        >
          Se connecter
        </Link>
      </p>
    </>
  );
}
