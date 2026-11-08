/**
 * Constantes du formulaire de dépôt de vente.
 * Valeurs alignées sur les enums du backend (venteController).
 */

/** Qualité du vendeur (étape Identité). */
export const QUALITES = [
  { value: 'proprietaire', label: 'Propriétaire' },
  { value: 'heritier', label: 'Héritier' },
  { value: 'mandataire', label: 'Mandataire' },
  { value: 'societe', label: 'Société' },
];

/** Pièces exigées pour le dépôt de vente (étape Pièces). */
export const PIECES_VENTE = [
  { name: 'notoriete', label: 'Acte de notoriété', required: false },
  { name: 'certificatSituationJuridique', label: 'Certificat de situation juridique (-3 mois)', required: true },
  { name: 'planTopographique', label: 'Plan topographique / document parcellaire', required: false },
  { name: 'photoTerrain', label: 'Photo du terrain', required: false },
];

/** Statut foncier du terrain (étape Statut foncier). */
export const STATUT_FONCIER = [
  { value: 'titre_immacule', label: 'Terrain titré et immaculé' },
  { value: 'cadastre', label: 'Terrain cadastré' },
  { value: 'non_titre_certificat', label: 'Propriété privée non titré avec certificat foncier' },
  { value: 'autre', label: 'Autre' },
];

/** Engagements à cocher avant envoi. */
export const ENGAGEMENTS = [
  {
    name: 'honneur',
    label: "Je certifie sur l'honneur l'exactitude des informations fournies.",
  },
  {
    name: 'verification',
    label: "J'autorise la vérification auprès des services fonciers.",
  },
  {
    name: 'presence',
    label: 'Je serai présent (ou représenté) lors de la descente du géomètre.',
  },
];

/** Statuts du dossier de vente, alignés sur `statut_vente`. */
export const STATUTS_VENTE = [
  { value: 'en_attente', label: 'En attente' },
  { value: 'geometre_affecte', label: 'Géomètre affecté' },
  { value: 'leve_recu', label: 'Levée reçue' },
  { value: 'approuvee', label: 'Approuvée' },
  { value: 'refusee', label: 'Refusée' },
  { value: 'terminee', label: 'Terminée' },
  { value: 'conclue', label: 'Conclue' },
];

/** Un géomètre ne peut être affecté que depuis le statut initial. */
export const STATUTS_VENTE_AFFECTABLES = new Set(['en_attente']);

/** L'approbation finale n'est possible qu'après réception du levé. */
export const STATUTS_VENTE_APPROUVABLES = new Set(['leve_recu']);

/** Le refus est possible avant l'affectation et après réception du levé. */
export const STATUTS_VENTE_REFUSABLES = new Set(['en_attente', 'leve_recu']);

/** Libellés du journal du dossier de vente. */
export const ACTIONS_HISTORIQUE = {
  depot: 'Dépôt du dossier',
  affectation: 'Géomètre affecté',
  leve: 'Levée enregistrée',
  leve_correction: 'Levée corrigée',
  refus: 'Dossier refusé',
  refus_auto: 'Refus automatique pour empiètement',
  approbation: 'Dossier approuvé',
};

export const LIBELLES_METHODE_LEVE = {
  gnss: 'GNSS',
  digitalisation: 'Digitalisation',
  plan_existant: 'Plan existant',
};

export const LIBELLES_DOCUMENTS_VENTE = {
  notoriete: 'Acte de notoriété',
  certificat_situation_juridique: 'Certificat de situation juridique',
  plan_topographique: 'Plan topographique',
  photo_terrain: 'Photo du terrain',
  copie_certificat_foncier: 'Copie du certificat foncier',
  cin_recto: 'CIN recto',
  cin_verso: 'CIN verso',
};

export const LIBELLES_STATUT_FONCIER = Object.fromEntries(
  STATUT_FONCIER.map((item) => [item.value, item.label])
);

export const LIBELLES_QUALITE_VENDEUR = Object.fromEntries(
  QUALITES.map((item) => [item.value, item.label])
);

/** Valeurs initiales du formulaire (une clé par champ du formulaire de vente). */
export const INITIAL_VALUES = {
  // Étape 1 : identité
  cin: '',
  qualite: '',
  // Étape 2 : terrain
  regionId: '',
  communeId: '',
  fokontanyId: '',
  lieuDit: '',
  prix: '',
  surfaceDeclaree: '',
  // Étape 4 : pièces
  documents: {
    notoriete: null,
    certificatSituationJuridique: null,
    planTopographique: null,
    photoTerrain: null,
    copieCertificatFoncier: null,
  },
  // Étape 5 : statut foncier
  statutFoncier: '',
  duplicataTitre: false,
  engagements: {
    honneur: false,
    verification: false,
    presence: false,
  },
};
