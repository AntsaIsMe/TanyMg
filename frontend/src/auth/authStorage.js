/**
 * Persistance de la session d'authentification.
 *
 * Seul ce module lit et écrit le jeton. La session vit dans `localStorage`
 * pour survivre au refresh et à la fermeture du navigateur. Une ancienne
 * session `sessionStorage` est migrée à la première lecture.
 */

const SESSION_KEY = 'tany.session';

function parseSession(raw) {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    return parsed?.token ? parsed : null;
  } catch {
    return null;
  }
}

export function readSession() {
  try {
    const stored = parseSession(localStorage.getItem(SESSION_KEY));
    if (stored) return stored;
  } catch {
    // Stockage local indisponible : on tente l'ancien emplacement.
  }

  try {
    const legacy = parseSession(sessionStorage.getItem(SESSION_KEY));
    if (!legacy) return null;

    if (writeSession(legacy)) {
      sessionStorage.removeItem(SESSION_KEY);
    }

    return legacy;
  } catch {
    return null;
  }
}

export function writeSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Rien à nettoyer si le stockage est indisponible.
  }

  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Rien à nettoyer si le stockage est indisponible.
  }
}
