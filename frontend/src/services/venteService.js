import {
  createVente as apiCreateVente,
  getVentes as apiGetVentes,
  getVente as apiGetVente,
} from '../api/venteApi';

/**
 * Construit le FormData multipart attendu par POST /api/vente.
 * Les fichiers utilisent les noms de champs du backend.
 */
export const buildVenteFormData = (values, documents) => {
  const body = new FormData();

  // Documents requis : notoriete, certificatSituationJuridique, planTopographique, photoTerrain
  ['notoriete', 'certificatSituationJuridique', 'planTopographique', 'photoTerrain'].forEach(
    (type) => {
      const file = documents[type] ?? null;
      if (file) body.append(`document_${type}`, file);
    }
  );

  // Document optionnel : copie du certificat foncier (si duplicata)
  if (documents.copieCertificatFoncier) {
    body.append('document_copieCertificatFoncier', documents.copieCertificatFoncier);
  }

  body.append('cin_vendeur', String(values.cin ?? ''));
  body.append('qualite_vendeur', values.qualite ?? '');
  body.append('code_region', values.regionId ?? '');
  body.append('code_commune', values.communeId ?? '');
  body.append('code_fokontany', values.fokontanyId ?? '');
  body.append('lieu_dit', values.lieuDit ?? '');

  body.append('prix_parcelle', String(values.prix ?? ''));
  body.append('superficie_declaree_parcelle', String(values.surfaceDeclaree ?? ''));
  body.append('litige_parcelle', String(values.litige ?? false));
  body.append('statut_foncier', values.statutFoncier ?? '');
  body.append('duplicata_titre', String(values.duplicataTitre ?? false));

  body.append('engagement_honneur', String(values.engagements?.honneur ?? false));
  body.append('engagement_verification', String(values.engagements?.verification ?? false));
  body.append('engagement_presence', String(values.engagements?.presence ?? false));

  return body;
};

export const venteService = {
  buildVenteFormData,
  createVente: (payload) => apiCreateVente(payload),
  getVentes: (params) => apiGetVentes(params),
  getVente: (id) => apiGetVente(id),
};
