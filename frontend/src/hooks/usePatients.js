import { useQuery } from '@tanstack/react-query';
import { getPatients } from '../api/patients';

// DOCTOR/ADMIN only. Used to resolve a chat participant's name by user id.
export function usePatients(enabled = true) {
  return useQuery({ queryKey: ['patients'], queryFn: getPatients, enabled });
}
