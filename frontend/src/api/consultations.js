import { api } from './client';

// Online consultations have no list endpoint — manage by id.
export const createConsultation = (payload) =>
  api.post('/online-consultation', payload);

export const getConsultation = (id) => api.get(`/online-consultation/${id}`);

export const updateConsultation = (payload) =>
  api.patch('/online-consultation', payload);

export const deleteConsultation = (id) => api.delete(`/online-consultation/${id}`);
