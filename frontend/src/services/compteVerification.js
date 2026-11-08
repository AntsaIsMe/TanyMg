/**
 * Statut de vérification d'un compte, partagé par le profil et les actions
 * d'achat ou de visite.
 */
export function verificationStatusOf(compte) {
  if (!compte) return 'non_verifie';
  if (compte.verifie === true) return 'verifie';

  const statut = compte.verification_statut ?? compte.statut_validation;
  if (statut === 'valide') return 'verifie';
  if (statut === 'refuse') return 'refuse';
  if (statut === 'en_attente') return 'en_attente';

  return compte.cin_soumis ? 'en_attente' : 'non_verifie';
}

export const estCompteVerifie = (compte) =>
  verificationStatusOf(compte) === 'verifie';
