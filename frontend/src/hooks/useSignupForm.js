/**
 * État et soumission du formulaire d'inscription.
 *
 * Le hook ne connaît ni le rôle imposé (admin) ni la navigation : il reçoit un
 * code de rôle fixe ou le résout depuis le choix du visiteur, puis délègue la
 * suite à `onSuccess`. L'appel API et les champs supplémentaires (jeton
 * d'invitation) sont injectables.
 */
import { useCallback, useState } from 'react';
import { register } from '../api/authApi';
import {
  buildSignupFormData,
  findSignupRole,
  STEP_FIELDS,
  validateSignup,
  validateSignupStep,
} from '../services/signupService';

/** Valeur partagée pour éviter une nouvelle référence à chaque rendu. */
const NO_EXTRA_FIELDS = Object.freeze({});

const INITIAL_VALUES = {
  nom: '',
  telephone: '',
  adresse: '',
  cinNumero: '',
  password: '',
  confirmPassword: '',
  role: '',
  cinRecto: null,
  cinVerso: null,
};

/**
 * @param {object} [options]
 * @param {string|null} [options.fixedRole] Code de rôle imposé (ex. `ADMIN`).
 * @param {(compte: object) => void} [options.onSuccess] Appelé après création.
 * @param {(formData: FormData) => Promise<object>} [options.submit] Appel API d'inscription.
 * @param {Record<string, string>} [options.extraFields] Champs ajoutés au corps.
 * @returns {object} Valeurs, erreurs et actions du formulaire.
 */
export const useSignupForm = ({
  fixedRole = null,
  onSuccess,
  submit = register,
  extraFields = NO_EXTRA_FIELDS,
} = {}) => {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  /**
   * Met à jour un champ texte et efface son erreur.
   *
   * @param {string} name Nom du champ.
   * @param {string} value Nouvelle valeur.
   */
  const setField = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }, []);

  /**
   * Met à jour un fichier et efface son erreur.
   *
   * @param {string} name Nom du champ.
   * @param {File|null} file Fichier choisi.
   */
  const setFile = useCallback((name, file) => {
    setValues((current) => ({ ...current, [name]: file }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }, []);

  /**
   * Valide une étape du carrousel et remplace uniquement ses erreurs.
   *
   * @param {string} stepKey Clé de l'étape.
   * @returns {boolean} `true` si l'étape est valide.
   */
  const validateStep = useCallback(
    (stepKey) => {
      const stepErrors = validateSignupStep(stepKey, values, {
        requireRole: !fixedRole,
      });

      setErrors((current) => {
        const next = { ...current };
        for (const field of STEP_FIELDS[stepKey]) delete next[field];
        return { ...next, ...stepErrors };
      });

      return Object.keys(stepErrors).length === 0;
    },
    [values, fixedRole]
  );

  /**
   * Valide puis envoie le formulaire.
   *
   * @param {React.FormEvent<HTMLFormElement>} event
   */
  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      const nextErrors = validateSignup(values, {
        requireRole: !fixedRole,
      });

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        setSubmitError('');
        return;
      }

      setErrors({});
      setSubmitError('');
      setSubmitting(true);

      try {
        const codeRole = fixedRole ?? findSignupRole(values.role).codeRole;
        const compte = await submit(
          buildSignupFormData(values, codeRole, extraFields)
        );
        onSuccess?.(compte);
      } catch (error) {
        setSubmitError(
          error?.message || "Inscription impossible. Réessayez."
        );
      } finally {
        setSubmitting(false);
      }
    },
    [values, fixedRole, onSuccess, submit, extraFields]
  );

  return {
    values,
    errors,
    submitError,
    submitting,
    setField,
    setFile,
    validateStep,
    handleSubmit,
  };
};
