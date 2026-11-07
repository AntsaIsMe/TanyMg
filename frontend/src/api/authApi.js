import { requestBlob, requestData } from './client';

/**
 * Ouvre une session. `numero` est le numéro de téléphone (`telephone_compte`).
 * Reponse : `{ token, compte }`.
 */
export const login = ({ numero, password }) =>
  requestData('/api/auth/login', {
    method: 'POST',
    body: { numero, password },
  });

/**
 * Crée un compte public (utilisateur ou géomètre).
 * Reponse : le compte cree, sans jeton.
 */
export const register = (formData) =>
  requestData('/api/auth/register', {
    method: 'POST',
    body: formData,
  });

/**
 * Vérifie un jeton d'invitation administrateur.
 * Reponse : `{ idAdmin, expiresAt }`.
 */
export const validateAdminInvite = (token) =>
  requestData(`/api/auth/admin-invite/${encodeURIComponent(token)}`);

/**
 * Crée un compte administrateur depuis une invitation.
 * Reponse : le compte cree, sans jeton.
 */
export const registerAdmin = (formData) =>
  requestData('/api/auth/register-admin', {
    method: 'POST',
    body: formData,
  });

/**
 * Revalide un jeton stocke et renvoie le compte courant.
 */
export const getMe = (token) => requestData('/api/auth/me', { token });

/**
 * Change le numéro de téléphone du compte connecté.
 */
export const updateTelephone = ({ telephone, password }) =>
  requestData('/api/auth/me/telephone', {
    method: 'PATCH',
    body: { telephone, password },
  });

/**
 * Modifie l'adresse du compte connecté.
 */
export const updateAdresse = ({ adresse }) =>
  requestData('/api/auth/me/adresse', {
    method: 'PATCH',
    body: { adresse },
  });

/**
 * Envoie les deux faces de la CIN pour un compte non vérifié.
 */
export const uploadCin = (formData) =>
  requestData('/api/auth/me/cin', {
    method: 'POST',
    body: formData,
  });

/**
 * Liste les comptes en attente de vérification (ADMIN).
 */
export const listPendingComptes = () =>
  requestData('/api/auth/comptes');

/**
 * Récupère le détail complet d'un compte (ADMIN).
 */
export const getCompteById = (numeroCompte) =>
  requestData(`/api/auth/comptes/${numeroCompte}`);

/**
 * Valide ou refuse la vérification d'un compte (ADMIN).
 * Accepte un booléen `verifie` ou un objet `{ statut: 'valide' | 'refuse', commentaire?: string }`.
 */
export const setCompteVerifie = (numeroCompte, payload) =>
  requestData(`/api/auth/comptes/${numeroCompte}/verification`, {
    method: 'PATCH',
    body: typeof payload === 'boolean' ? { verifie: payload } : payload,
  });

/**
 * Lit une face de la CIN d'un compte (ADMIN).
 */
export const getCinBlob = (numeroCompte, side) =>
  requestBlob(`/api/auth/comptes/${numeroCompte}/cin/${side}`);
