import { api } from './client';

// --- Services (GET /services returns a bare array; others are wrapped) ---
export const listServices = async () => {
  const data = await api.get('/services');
  return Array.isArray(data) ? data : [];
};
export const createService = (payload) => api.post('/services', payload);
export const updateService = (id, payload) => api.put(`/services/${id}`, payload);
export const deleteService = (id) => api.delete(`/services/${id}`);

// --- Specializations ---
export const listSpecializations = () => api.get('/specializations');
export const createSpecialization = (payload) => api.post('/specializations', payload);
export const updateSpecialization = (id, payload) =>
  api.put(`/specializations/${id}`, payload);
export const deleteSpecialization = (id) => api.delete(`/specializations/${id}`);
