import { api } from './client';

export const getClinicStatistics = (clinicId, { startDate, endDate }) =>
  api.get(`/statistics/clinics/${clinicId}/statistics`, { params: { startDate, endDate } });

export const getDoctorStatistics = (doctorId, { startDate, endDate }) =>
  api.get(`/statistics/doctor/${doctorId}/statistics`, { params: { startDate, endDate } });
