export const FALLBACK_STATUT_COLOR = '#6b7280';

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/**
 * Valide une couleur CSS hexadécimale et applique un gris neutre sinon.
 */
export const normalizeStatutColor = (color) => {
  if (typeof color !== 'string') return FALLBACK_STATUT_COLOR;

  const value = color.trim();
  return HEX_COLOR.test(value) ? value : FALLBACK_STATUT_COLOR;
};
