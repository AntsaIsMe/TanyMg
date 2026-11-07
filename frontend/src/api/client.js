/**
 * Transport HTTP centralisé.
 *
 * Seul ce module a le droit d'appeler `fetch`. Les services, les hooks et les
 * composants passent par les fonctions exposées ici.
 */

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  constructor(message, { status = 0, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Reprend le message d'erreur `{ error }` de l'API quand il existe.
 */
async function readErrorMessage(response) {
  try {
    const payload = await response.json();
    if (payload && typeof payload.error === 'string') return payload.error;
    if (payload && typeof payload.message === 'string') return payload.message;
  } catch {
    // Corps non JSON : on garde le message générique.
  }

  return `Requête échouée (HTTP ${response.status}).`;
}

export async function requestJson(
  path,
  { signal, method = 'GET', body, token } = {}
) {
  const headers = { Accept: 'application/json' };

  // FormData porte son propre Content-Type (avec le boundary) : le laisser au navigateur.
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json';

  // ponytail: auto-inject token from sessionStorage if not explicitly provided
  const session = sessionStorage.getItem('tany.session');
  const activeToken = token || (session ? JSON.parse(session).token : null);

  if (activeToken) headers.Authorization = `Bearer ${activeToken}`;

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Le serveur est injoignable.', { cause: error });
  }

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), {
      status: response.status,
    });
  }

  try {
    return await response.json();
  } catch (error) {
    throw new ApiError('Réponse JSON invalide.', {
      status: response.status,
      cause: error,
    });
  }
}

/**
 * Déballe l'enveloppe standard `{ message, data }` de l'API.
 */
export async function requestBlob(path, { token } = {}) {
  const headers = {};
  const session = sessionStorage.getItem('tany.session');
  const activeToken = token || (session ? JSON.parse(session).token : null);

  if (activeToken) headers.Authorization = `Bearer ${activeToken}`;

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, { headers });
  } catch (error) {
    throw new ApiError('Le serveur est injoignable.', { cause: error });
  }

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), {
      status: response.status,
    });
  }

  return response.blob();
}

export async function requestData(path, options) {
  const payload = await requestJson(path, options);

  if (!payload || payload.data === undefined) {
    throw new ApiError('Réponse API invalide : champ `data` attendu.');
  }

  return payload.data;
}

/**
 * Déballe l'enveloppe paginée `{ message, data, meta }`.
 * Le `meta` porte la page, la limite et le total nécessaires à la pagination.
 */
export async function requestPage(path, options) {
  const payload = await requestJson(path, options);

  if (!payload || payload.data === undefined || payload.meta === undefined) {
    throw new ApiError('Réponse API invalide : champs `data` et `meta` attendus.');
  }

  return { data: payload.data, meta: payload.meta };
}
