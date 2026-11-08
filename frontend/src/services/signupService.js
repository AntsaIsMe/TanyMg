/**
 * Règles de l'auto-inscription : rôles proposés, étapes du carrousel,
 * validation et construction du corps multipart attendu par
 * `POST /api/auth/register`.
 */
import { isValidPhone, normalizePhone } from './phoneService';

/** Taille maximale d'une pièce d'identité, alignée sur le backend (10 Mo). */
export const MAX_CIN_FILE_SIZE = 10 * 1024 * 1024;

/** Types acceptés par `runCompteUpload`. */
export const CIN_ACCEPT = '.jpg,.jpeg,.png,.webp,.pdf';

const CIN_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const NOM_MIN_LENGTH = 2;
const NOM_MAX_LENGTH = 100;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 72;
const ADRESSE_MAX_LENGTH = 255;
const CIN_NUMERO_PATTERN = /^[0-9A-Z]{6,20}$/;

/**
 * Choix proposés au visiteur.
 *
 * Acheteur et vendeur partagent le même compte `USER` en base : les présenter
 * comme une seule option évite deux comptes pour la même personne.
 */
export const SIGNUP_ROLES = [
  { value: 'user', codeRole: 'USER', label: 'Acheteur / Vendeur' },
  { value: 'geometre', codeRole: 'GEOM', label: 'Géomètre' },
];

/** Étapes du carrousel d'inscription, dans l'ordre d'affichage. */
export const SIGNUP_STEPS = [
  { key: 'identite', title: 'Identité' },
  { key: 'profil', title: 'Profil' },
  { key: 'compte', title: 'Compte' },
];

/** Champs validés par étape, utilisés pour ne remplacer que leurs erreurs. */
export const STEP_FIELDS = {
  identite: ['nom', 'telephone', 'adresse'],
  profil: ['role', 'cinNumero', 'cinRecto', 'cinVerso'],
  compte: ['password', 'confirmPassword'],
};

/**
 * Retrouve un choix de rôle par sa valeur.
 *
 * @param {string} value
 * @returns {{ value: string, codeRole: string, label: string }|null}
 */
export const findSignupRole = (value) =>
  SIGNUP_ROLES.find((role) => role.value === value) ?? null;

/**
 * Valide un fichier d'identité avant l'envoi.
 *
 * @param {File|null} file
 * @param {string} label Nom du champ, pour le message d'erreur.
 * @returns {string|undefined}
 */
export const validateCinFile = (file, label) => {
  if (!file) return undefined;
  if (file.size > MAX_CIN_FILE_SIZE) return `${label} dépasse 10 Mo.`;
  if (!CIN_MIME_TYPES.has(file.type)) {
    return `${label} doit être une image JPEG, PNG, WebP ou un PDF.`;
  }
  return undefined;
};

/**
 * Supprime les entrées indéfinies d'un objet d'erreurs.
 *
 * @param {Record<string, string|undefined>} errors
 * @returns {Record<string, string>}
 */
const compact = (errors) =>
  Object.fromEntries(
    Object.entries(errors).filter(([, message]) => Boolean(message))
  );

const validateNom = (nom) =>
  nom.length < NOM_MIN_LENGTH || nom.length > NOM_MAX_LENGTH
    ? `Le nom doit contenir entre ${NOM_MIN_LENGTH} et ${NOM_MAX_LENGTH} caractères.`
    : undefined;

const validateTelephone = (telephone) =>
  isValidPhone(normalizePhone(telephone))
    ? undefined
    : 'Entrez un numéro valide (ex. 034 12 345 67).';

const validateAdresse = (adresse) =>
  adresse.length > ADRESSE_MAX_LENGTH
    ? `L'adresse ne peut pas dépasser ${ADRESSE_MAX_LENGTH} caractères.`
    : undefined;

export const normalizeCinNumero = (value) =>
  String(value ?? '').replace(/[\s-]/g, '').toUpperCase();

export const validateCinNumero = (value) => {
  const cinNumero = normalizeCinNumero(value);
  if (!cinNumero) return undefined;
  return CIN_NUMERO_PATTERN.test(cinNumero)
    ? undefined
    : 'Le numéro CIN doit contenir entre 6 et 20 chiffres ou lettres.';
};

const validatePassword = (password) =>
  password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH
    ? `Le mot de passe doit contenir entre ${PASSWORD_MIN_LENGTH} et ${PASSWORD_MAX_LENGTH} caractères.`
    : undefined;

const validateConfirmation = (password, confirmPassword) =>
  password === confirmPassword
    ? undefined
    : 'Les deux mots de passe ne correspondent pas.';

/**
 * Valide les champs d'une seule étape du carrousel.
 *
 * @param {string} stepKey Clé de l'étape (`profil`, `identite`, `compte`).
 * @param {object} values Valeurs du formulaire.
 * @param {{ requireRole?: boolean }} [options] `false` quand le rôle est imposé.
 * @returns {Record<string, string>} Erreurs des champs de l'étape.
 */
export const validateSignupStep = (stepKey, values, { requireRole = true } = {}) => {
  if (stepKey === 'identite') {
    return compact({
      nom: validateNom(values.nom.trim()),
      telephone: validateTelephone(values.telephone),
      adresse: validateAdresse(values.adresse.trim()),
    });
  }

  if (stepKey === 'profil') {
    // Le CIN est facultatif, mais ses trois éléments vont ensemble.
    const cinNumero = normalizeCinNumero(values.cinNumero);
    const cinStarted = Boolean(
      cinNumero || values.cinRecto || values.cinVerso
    );

    return compact({
      role: requireRole
        ? findSignupRole(values.role)
          ? undefined
          : 'Choisissez votre profil.'
        : undefined,
      cinNumero:
        validateCinNumero(values.cinNumero) ??
        (cinStarted && !cinNumero
          ? 'Le numéro CIN est requis quand vous ajoutez les photos.'
          : undefined),
      cinRecto:
        validateCinFile(values.cinRecto, 'La face') ??
        (cinStarted && !values.cinRecto
          ? 'La face recto est requise quand vous renseignez le CIN.'
          : undefined),
      cinVerso:
        validateCinFile(values.cinVerso, 'Le dos') ??
        (cinStarted && !values.cinVerso
          ? 'La face verso est requise quand vous renseignez le CIN.'
          : undefined),
    });
  }

  return compact({
    password: validatePassword(values.password),
    confirmPassword: validateConfirmation(
      values.password,
      values.confirmPassword
    ),
  });
};

/**
 * Valide l'ensemble du formulaire d'inscription.
 *
 * @param {object} values Valeurs saisies.
 * @param {{ requireRole?: boolean }} [options]
 * @returns {Record<string, string>} Erreurs indexées par champ.
 */
export const validateSignup = (values, { requireRole = true } = {}) => ({
  ...validateSignupStep('identite', values),
  ...validateSignupStep('profil', values, { requireRole }),
  ...validateSignupStep('compte', values),
});

/**
 * Construit le corps multipart envoyé à l'API.
 *
 * @param {object} values Valeurs validées du formulaire.
 * @param {string} codeRole Code de rôle à envoyer (`USER`, `GEOM`, `ADMIN`).
 * @param {Record<string, string>} [extraFields] Champs supplémentaires (ex. jeton d'invitation).
 * @returns {FormData}
 */
export const buildSignupFormData = (values, codeRole, extraFields = {}) => {
  const formData = new FormData();

  formData.append('nom_compte', values.nom.trim());
  formData.append('telephone_compte', normalizePhone(values.telephone));
  formData.append('password_compte', values.password);
  formData.append('code_role', codeRole);

  for (const [name, value] of Object.entries(extraFields)) {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(name, value);
    }
  }

  const adresse = values.adresse.trim();
  if (adresse) formData.append('adresse', adresse);

  const cinNumero = normalizeCinNumero(values.cinNumero);
  if (cinNumero) formData.append('cin_numero', cinNumero);

  if (values.cinRecto) formData.append('cin_recto', values.cinRecto);
  if (values.cinVerso) formData.append('cin_verso', values.cinVerso);

  return formData;
};
