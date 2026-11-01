import { requestData } from './client';

export const getParcelles = (signal) =>
  requestData('/api/parcelle', { signal });
