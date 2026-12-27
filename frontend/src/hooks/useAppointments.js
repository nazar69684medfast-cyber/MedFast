import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listMyAppointments,
  listDoctorSchedule,
  cancelAppointment,
  updateAppointment,
  startConsultation,
  completeAppointment,
  markAppointmentMissed,
} from '../api/appointments';

export function useMyAppointments(page = 0) {
  return useQuery({
    queryKey: ['appointments', page],
    queryFn: () => listMyAppointments({ page, size: 10 }),
  });
}

export function useDoctorSchedule(page = 0) {
  return useQuery({
    queryKey: ['doctor-schedule', page],
    queryFn: () => listDoctorSchedule({ page, size: 10 }),
  });
}

// Patient cancels one of their own appointments.
export function useCancelAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
  });
}

// Patient reschedules one of their own appointments.
export function useUpdateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateAppointment(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
  });
}

// Doctor-side status transitions on their schedule.
export function useAppointmentAction(action) {
  const qc = useQueryClient();
  const fns = {
    start: startConsultation,
    complete: completeAppointment,
    miss: markAppointmentMissed,
    cancel: cancelAppointment,
  };
  return useMutation({
    mutationFn: fns[action],
    onSuccess: () => qc.invalidateQueries({ queryKey: ['doctor-schedule'] }),
  });
}
