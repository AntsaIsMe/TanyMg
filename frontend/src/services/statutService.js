import { getStatuts } from '../api/statutApi';
import { normalizeStatutColor } from './statutColor';

export const listStatuts = async (signal) => {
  const statuts = await getStatuts(signal);

  return statuts.map((statut) => ({
    ...statut,
    couleur_statut: normalizeStatutColor(statut.couleur_statut),
  }));
};

export const buildStatutMap = (statuts = []) =>
  new Map(statuts.map((statut) => [statut.code_statut, statut]));
