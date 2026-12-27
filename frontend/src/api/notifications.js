import { api } from './client';

export const listNotifications = (params) =>
  api.get('/notifications', { params });

export const markNotificationRead = (id) =>
  api.patch(`/notifications/${id}/read`);
