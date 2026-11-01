import { requestData } from './client';

export const getStatuts = (signal) =>
  requestData('/api/statut', { signal });
