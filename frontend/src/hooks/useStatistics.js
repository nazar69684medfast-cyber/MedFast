import { useQuery } from '@tanstack/react-query';
import { getClinicStatistics, getDoctorStatistics } from '../api/statistics';

export function useClinicStatistics(clinicId, range) {
  return useQuery({
    queryKey: ['clinic-statistics', clinicId, range.startDate, range.endDate],
    queryFn: () => getClinicStatistics(clinicId, range),
    enabled: !!clinicId && !!range.startDate && !!range.endDate,
  });
}

export function useDoctorStatistics(doctorId, range) {
  return useQuery({
    queryKey: ['doctor-statistics', doctorId, range.startDate, range.endDate],
    queryFn: () => getDoctorStatistics(doctorId, range),
    enabled: !!doctorId && !!range.startDate && !!range.endDate,
  });
}
