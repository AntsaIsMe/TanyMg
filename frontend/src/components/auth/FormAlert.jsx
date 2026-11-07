/**
 * Bandeau d'information globale du formulaire (erreur serveur ou succès).
 * `role="alert"` garantit l'annonce par les lecteurs d'écran.
 */
const TONES = {
  error: 'border-danger/30 bg-danger-soft text-danger',
  success: 'border-primary/30 bg-secondary text-primary-strong',
};

export default function FormAlert({ tone = 'error', children }) {
  if (!children) return null;

  return (
    <p role="alert" className={`mt-4 rounded-lg border px-3 py-2 text-sm ${TONES[tone]}`}>
      {children}
    </p>
  );
}
