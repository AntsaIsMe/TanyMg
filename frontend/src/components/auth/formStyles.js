/**
 * Classes partagées par les champs des formulaires d'authentification.
 * Les couleurs proviennent uniquement des tokens de `index.css`.
 */

/** Style de base d'un champ texte. */
export const INPUT_BASE =
  'w-full rounded-lg border bg-bg px-4 py-3 text-base text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong';

/** Bordure d'un champ selon son état de validation. */
export const inputBorderClass = (hasError) =>
  hasError ? 'border-danger' : 'border-primary/20';
