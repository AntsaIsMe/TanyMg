export const STATUTS_ACTIFS = [
  'en_attente_vendeur',
  'contre_proposition',
  'creneau_confirme',
  'a_planifier_admin',
];

export const STATUTS_DEMANDE = [
  { code: 'en_attente_vendeur', libelle: 'En attente du vendeur' },
  { code: 'contre_proposition', libelle: 'Contre-proposition' },
  { code: 'creneau_confirme', libelle: 'Créneau confirmé' },
  { code: 'a_planifier_admin', libelle: 'À planifier par un administrateur' },
  { code: 'realisee', libelle: 'Réalisée' },
  { code: 'refusee', libelle: 'Refusée' },
  { code: 'annulee', libelle: 'Annulée' },
  { code: 'expiree', libelle: 'Expirée' },
];

export const isDemandeActive = (demande) =>
  STATUTS_ACTIFS.includes(demande?.statut?.code);

export const libelleTypeDemande = (type) =>
  type === 'achat' ? 'Achat' : 'Visite';
