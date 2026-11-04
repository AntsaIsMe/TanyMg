export const STATUTS_JURIDIQUES = [
  { value: 'titre', label: 'Titre' },
  { value: 'certificat_foncier', label: 'Certificat foncier' },
  { value: 'non_titre', label: 'Non titré' },
];

const LABELS = new Map(
  STATUTS_JURIDIQUES.map((statut) => [statut.value, statut.label])
);

export const statutJuridiqueLabel = (value) => LABELS.get(value) ?? 'Non renseigné';
