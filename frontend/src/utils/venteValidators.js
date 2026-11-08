import { PIECES_VENTE } from '../constants/vente';

const REQUIRED = 'Champ obligatoire';
const isEmpty = (v) => v === '' || v == null;

/** Étape 1 : identité du vendeur. */
export function validateIdentite({ cin, qualite }) {
  const errors = {};
  if (!/^\d{12}$/.test(cin)) errors.cin = 'Le CIN doit contenir 12 chiffres';
  if (isEmpty(qualite)) errors.qualite = REQUIRED;
  return errors;
}

/** Étape 2 : description du terrain. */
export function validateTerrain(v) {
  const errors = {};
  ['regionId', 'communeId', 'fokontanyId'].forEach((k) => {
    if (isEmpty(v[k])) errors[k] = REQUIRED;
  });
  return errors;
}

/** Étape 3 : prix, surface et litige. */
export function validatePrixSurfaceLitige(v) {
  const errors = {};

  if (isEmpty(v.prix) || Number(v.prix) <= 0) errors.prix = 'Indiquez un prix valide';
  if (!isEmpty(v.surfaceDeclaree) && Number(v.surfaceDeclaree) <= 0) {
    errors.surfaceDeclaree = 'Surface invalide';
  }
  if (v.litige === undefined || v.litige === null) {
    errors.litige = REQUIRED;
  }

  return errors;
}

/** Étape 4 : pièces jointes. */
export function validatePieces(v) {
  const errors = {};

  PIECES_VENTE.forEach(({ name }) => {
    if (!v.documents?.[name]) errors[name] = 'Pièce obligatoire';
  });

  return errors;
}

/** Étape 5 : statut foncier, duplicata et engagements. */
export function validateStatutFoncier(v) {
  const errors = {};

  if (isEmpty(v.statutFoncier)) errors.statutFoncier = REQUIRED;

  if (v.duplicataTitre && !v.documents?.copieCertificatFoncier) {
    errors.copieCertificatFoncier = 'Pièce obligatoire';
  }

  if (!Object.values(v.engagements).every(Boolean)) {
    errors.engagements = 'Tous les engagements sont obligatoires';
  }

  return errors;
}

/** Un validateur par étape, dans l'ordre du formulaire. */
export const VALIDATORS = [
  validateIdentite,
  validateTerrain,
  validatePrixSurfaceLitige,
  validatePieces,
  validateStatutFoncier,
];
