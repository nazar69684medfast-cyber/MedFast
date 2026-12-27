import { useQuery } from '@tanstack/react-query';
import { listDoctors } from '../api/doctors';

export function useDoctors() {
  return useQuery({ queryKey: ['doctors'], queryFn: listDoctors });
}
