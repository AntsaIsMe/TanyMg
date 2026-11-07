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
  { name: 'notoriete', label: 'Acte de notoriété' },
  { name: 'cin_recto', label: 'CNI recto' },
  { name: 'cin_verso', label: 'CNI verso' },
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
    label: 'Je serai présent (ou représenté) avec les riverains lors de la descente du géomètre.',
  },
  { name: 'cgu', label: "J'accepte les CGU et la protection des données personnelles." },
];

/** Statut juridique de la parcelle (enum backend : titre, certificat_foncier, non_titre). */
export const STATUT_JURIDIQUE = [
  { value: 'titre', label: 'Titre foncier' },
  { value: 'certificat_foncier', label: 'Certificat foncier' },
  { value: 'non_titre', label: 'Non titré' },
];

/** Méthode de levé (enum backend : gnss, digitalisation, plan_existant). */
export const METHODE_LEVE = [
  { value: 'gnss', label: 'GNSS (GPS)' },
  { value: 'digitalisation', label: 'Digitalisation sur plan' },
  { value: 'plan_existant', label: 'Plan existant' },
];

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
  statutJuridique: 'non_titre',
  methodeLeve: 'digitalisation',
  referenceTitre: '',
  precisionCm: '',
  dateLeve: '',
  litige: false,
  referenceParcelle: '',
  // Étape 3 : pièces
  terrainFile: null,
  documents: {
    notoriete: null,
    cin_recto: null,
    cin_verso: null,
  },
  engagements: {
    honneur: false,
    verification: false,
    presence: false,
    cgu: false,
  },
};
