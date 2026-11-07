import { requestData } from './client';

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
