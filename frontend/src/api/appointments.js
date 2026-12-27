import { api } from './client';

export const listMyAppointments = (params) =>
  api.get('/appointments', { params });

export const listDoctorSchedule = (params) =>
  api.get('/appointments/doctor', { params });

export const createAppointment = ({ referralId, date, time }) =>
  api.post('/appointments', { referralId, date, time });

export const cancelAppointment = (id) =>
  api.patch(`/appointments/${id}/cancel`);

// Patient reschedules an appointment (date must be in the future).
export const updateAppointment = (id, { date, time, status }) =>
  api.put(`/appointments/${id}`, { date, time, status });

export const confirmAppointment = (id) =>
  api.post(`/appointments/${id}/confirm`);

export const startConsultation = (id) =>
  api.patch(`/appointments/${id}/start`);

export const completeAppointment = (id) =>
  api.patch(`/appointments/${id}/complete`);

export const markAppointmentMissed = (id) =>
  api.patch(`/appointments/${id}/miss`);
