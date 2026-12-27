import { api } from './client';

export const listDoctors = () => api.get('/doctors');

export const getDoctor = (id) => api.get(`/doctors/${id}`);

export const searchDoctors = (params) =>
  api.get('/doctors/search', { params });

// --- Admin doctor management ---
// Register a new doctor (admin). Body: firstName, lastName, birthDate,
// specializationIds, licenseNumber, email, phoneNumber.
export const registerDoctor = (payload) =>
  api.post('/registration/doctors/admin', payload);

// Update a doctor's profile (admin). Body: firstName, lastName, bio,
// phoneNumber, licenseNumber, specializationIds, clinicIds.
export const updateDoctor = (id, payload) => api.put(`/doctors/${id}`, payload);

export const deleteDoctor = (id) => api.delete(`/doctors/${id}`);
