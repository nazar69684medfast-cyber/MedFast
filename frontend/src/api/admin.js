import { api } from './client';

export const getPlatformStatistics = (params) =>
  api.get('/statistics/admin', { params });

export const listUsers = (params) => api.get('/users', { params });

// Admin edits a user. Body: email, password?, firstName, lastName, birthDate, status, profileUrl?
export const updateUser = (id, payload) => api.put(`/users/${id}`, payload);
