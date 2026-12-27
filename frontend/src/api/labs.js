import { api } from './client';

// Lab test history for the current patient (grouped by lab appointment).
export const getLabHistory = (params) =>
  api.get('/test/history', { params });

// Catalogue of orderable lab tests.
export const listLabTests = () => api.get('/lab-tests');

// Doctor orders lab tests for a patient (creates a lab appointment).
// Body: patientId, clinicId, date (yyyy-MM-dd), time (HH:mm:ss), labTestIds[].
export const createLabOrder = (payload) => api.post('/test', payload);
