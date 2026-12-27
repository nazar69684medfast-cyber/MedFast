import { api } from './client';

// GET /services returns a bare array (or 204 No Content).
export const getServices = async () => {
  const data = await api.get('/services');
  return Array.isArray(data) ? data : [];
};
