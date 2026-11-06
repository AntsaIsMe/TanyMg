import { requestData } from './client';

/**
 * Ouvre une session. `numero` est le numero de compte (`numero_compte`).
 * Reponse : `{ token, compte }`.
 */
export const login = ({ numero, password }) =>
  requestData('/api/auth/login', {
    method: 'POST',
    body: { numero, password },
  });

/**
 * Revalide un jeton stocke et renvoie le compte courant.
 */
export const getMe = (token) => requestData('/api/auth/me', { token });
