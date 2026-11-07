import { requestData, requestPage } from './client';

export const listNotifications = ({ limit = 50, unread = false, signal } = {}) => {
  const params = new URLSearchParams({ limit: String(limit) });
  if (unread) params.set('unread', '1');

  return requestPage(`/api/notification?${params.toString()}`, { signal });
};

export const markNotificationRead = (id) =>
  requestData(`/api/notification/${id}`, { method: 'PATCH' });
