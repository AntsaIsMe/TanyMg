/**
 * Colonnes publiques d'un compte et statuts de vérification calculés.
 *
 * Partagées par l'authentification et l'inscription pour que le statut renvoyé
 * au client soit identique dans les deux flux.
 */
export const COMPTE_COLUMNS = `
  c.numero_compte,
  c.nom_compte,
  c.telephone_compte,
  c.code_role,
  r.libelle AS role_compte,
  c.adresse,
  c.cin_numero,
  c.verifie,
  (c.cin_recto IS NOT NULL AND c.cin_verso IS NOT NULL) AS cin_soumis,
  v.code_validation,
  COALESCE(v.statut, CASE WHEN c.verifie THEN 'valide' ELSE 'non_verifie' END) AS statut_validation,
  v.commentaire AS commentaire_validation,
  CASE
    WHEN v.statut = 'valide' OR c.verifie THEN 'valide'
    WHEN v.statut = 'refuse' THEN 'refuse'
    WHEN c.cin_recto IS NOT NULL AND c.cin_verso IS NOT NULL THEN 'en_attente'
    ELSE 'non_verifie'
  END AS verification_statut,
  c.created_at_compte`;
