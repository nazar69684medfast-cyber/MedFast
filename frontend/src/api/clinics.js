import { api } from './client';

export const listClinics = () => api.get('/clinics');

export const getClinic = (id) => api.get(`/clinics/${id}`);
