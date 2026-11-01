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

export async function requestJson(path, { signal } = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Le serveur est injoignable.', { cause: error });
  }

  if (!response.ok) {
    throw new ApiError(`Requête échouée (HTTP ${response.status}).`, {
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
export async function requestData(path, options) {
  const payload = await requestJson(path, options);

  if (!payload || !Array.isArray(payload.data)) {
    throw new ApiError('Réponse API invalide : tableau `data` attendu.');
  }

  return payload.data;
}
