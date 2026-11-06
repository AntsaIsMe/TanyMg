/**
 * Règles de l'auto-inscription : rôles proposés, validation du formulaire et
 * construction du corps multipart attendu par `POST /api/auth/register`.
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

/**
 * Choix proposés au visiteur. "Acheteur" et "Vendeur" partagent le code
 * `USER` : la base distingue les capacités, pas l'intention déclarée.
 */
export const SIGNUP_ROLES = [
  {
    value: 'acheteur',
    codeRole: 'USER',
    label: 'Acheteur',
    description: 'Je cherche une parcelle à acheter.',
  },
  {
    value: 'vendeur',
    codeRole: 'USER',
    label: 'Vendeur',
    description: 'Je mets une parcelle en vente.',
  },
  {
    value: 'geometre',
    codeRole: 'GEOM',
    label: 'Géomètre',
    description: 'Je réalise des relevés et des plans.',
  },
];

/**
 * Retrouve un choix de rôle par sa valeur.
 *
 * @param {string} value
 * @returns {{ value: string, codeRole: string, label: string, description: string }|null}
 */
export const findSignupRole = (value) =>
  SIGNUP_ROLES.find((role) => role.value === value) ?? null;

/**
 * Valide un fichier d'identité avant l'envoi.
 *
 * @param {File|null} file
 * @param {string} label Nom du champ, pour le message d'erreur.
 * @returns {string|null} Message d'erreur, ou null.
 */
const validateCinFile = (file, label) => {
  if (!file) return null;
  if (file.size > MAX_CIN_FILE_SIZE) {
    return `${label} dépasse 10 Mo.`;
  }
  if (!CIN_MIME_TYPES.has(file.type)) {
    return `${label} doit être une image JPEG, PNG, WebP ou un PDF.`;
  }
  return null;
};

/**
 * Valide l'ensemble du formulaire d'inscription.
 *
 * @param {object} values Valeurs saisies.
 * @param {{ requireRole?: boolean }} [options]
 * @returns {Record<string, string>} Erreurs indexées par champ.
 */
export const validateSignup = (values, { requireRole = true } = {}) => {
  const errors = {};
  const nom = values.nom.trim();
  const telephone = normalizePhone(values.telephone);

  if (nom.length < NOM_MIN_LENGTH || nom.length > NOM_MAX_LENGTH) {
    errors.nom = `Le nom doit contenir entre ${NOM_MIN_LENGTH} et ${NOM_MAX_LENGTH} caractères.`;
  }

  if (!isValidPhone(telephone)) {
    errors.telephone = 'Entrez un numéro valide (ex. 034 12 345 67).';
  }

  if (values.adresse.trim().length > ADRESSE_MAX_LENGTH) {
    errors.adresse = `L'adresse ne peut pas dépasser ${ADRESSE_MAX_LENGTH} caractères.`;
  }

  if (
    values.password.length < PASSWORD_MIN_LENGTH ||
    values.password.length > PASSWORD_MAX_LENGTH
  ) {
    errors.password = `Le mot de passe doit contenir entre ${PASSWORD_MIN_LENGTH} et ${PASSWORD_MAX_LENGTH} caractères.`;
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Les deux mots de passe ne correspondent pas.';
  }

  if (requireRole && !findSignupRole(values.role)) {
    errors.role = 'Choisissez votre profil.';
  }

  const rectoError = validateCinFile(values.cinRecto, "La pièce recto");
  if (rectoError) errors.cinRecto = rectoError;

  const versoError = validateCinFile(values.cinVerso, "La pièce verso");
  if (versoError) errors.cinVerso = versoError;

  return errors;
};

/**
 * Construit le corps multipart envoyé à l'API.
 *
 * @param {object} values Valeurs validées du formulaire.
 * @param {string} codeRole Code de rôle à envoyer (`USER`, `GEOM`, `ADMIN`).
 * @returns {FormData}
 */
export const buildSignupFormData = (values, codeRole) => {
  const formData = new FormData();

  formData.append('nom_compte', values.nom.trim());
  formData.append('telephone_compte', normalizePhone(values.telephone));
  formData.append('password_compte', values.password);
  formData.append('code_role', codeRole);

  const adresse = values.adresse.trim();
  if (adresse) formData.append('adresse', adresse);

  if (values.cinRecto) formData.append('cin_recto', values.cinRecto);
  if (values.cinVerso) formData.append('cin_verso', values.cinVerso);

  return formData;
};
