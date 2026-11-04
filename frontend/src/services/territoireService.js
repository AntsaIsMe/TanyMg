import {
  getCommunes,
  getFokontany,
  getRegions,
} from '../api/territoireApi';

export const listRegions = (signal) => getRegions(signal);

export const listCommunes = (signal, options) => getCommunes(signal, options);

export const listFokontany = (signal, options) => getFokontany(signal, options);
