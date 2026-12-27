import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getDoctorFeedback,
  createDoctorFeedback,
  getClinicFeedback,
  createClinicFeedback,
} from '../api/feedback';

export function useDoctorFeedback(doctorId) {
  return useQuery({
    queryKey: ['doctor-feedback', doctorId],
    queryFn: () => getDoctorFeedback(doctorId, { page: 0, size: 20 }),
    enabled: !!doctorId,
  });
}

export function useCreateDoctorFeedback(doctorId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createDoctorFeedback,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['doctor-feedback', doctorId] }),
  });
}

export function useClinicFeedback(clinicId) {
  return useQuery({
    queryKey: ['clinic-feedback', clinicId],
    queryFn: () => getClinicFeedback(clinicId, { page: 0, size: 20 }),
    enabled: !!clinicId,
  });
}

export function useCreateClinicFeedback(clinicId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createClinicFeedback,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clinic-feedback', clinicId] }),
  });
}
