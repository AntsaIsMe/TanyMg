/**
 * Normalisation et validation des numéros de téléphone malgaches.
 *
 * Un numéro est présenté par groupes ("034 12 345 67") mais envoyé à l'API
 * sous forme de dix chiffres ("0341234567").
 */

/**
 * Réduit une saisie à ses chiffres et convertit le préfixe international
 * "+261" en "0".
 *
 * @param {string} value Saisie brute.
 * @returns {string} Dix chiffres au maximum.
 */
export const normalizePhone = (value) => {
  let digits = String(value ?? '').replace(/\D/g, '');
  if (digits.startsWith('261')) digits = `0${digits.slice(3)}`;
  return digits.slice(0, 10);
};

/**
 * Formate une saisie pour l'affichage ("034 12 345 67").
 *
 * @param {string} value Saisie brute.
 * @returns {string}
 */
export const formatPhone = (value) => {
  const digits = normalizePhone(value);
  return [digits.slice(0, 3), digits.slice(3, 5), digits.slice(5, 8), digits.slice(8, 10)]
    .filter(Boolean)
    .join(' ');
};

/**
 * Vérifie un numéro mobile malgache.
 * Mobiles : 032/037 (Orange), 033 (Airtel), 034/038 (Telma).
 *
 * @param {string} value Dix chiffres, sans espaces.
 * @returns {boolean}
 */
export const isValidPhone = (value) => /^03[23478]\d{7}$/.test(value);
