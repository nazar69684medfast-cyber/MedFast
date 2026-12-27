import { api } from './client';

// Rating summary + paginated reviews for a doctor (public).
export const getDoctorFeedback = (doctorId, params) =>
  api.get(`/feedbacks/doctors/${doctorId}`, { params });

// Patient leaves a review for a doctor.
export const createDoctorFeedback = (payload) =>
  api.post('/feedbacks/doctors', payload);

// Rating summary + paginated reviews for a clinic.
export const getClinicFeedback = (clinicId, params) =>
  api.get(`/feedbacks/clinics/${clinicId}`, { params });

// Patient leaves a review for a clinic.
export const createClinicFeedback = (payload) =>
  api.post('/feedbacks/clinics', payload);
