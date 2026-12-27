import { useQuery } from '@tanstack/react-query';
import { listClinics } from '../api/clinics';

export function useClinics() {
  return useQuery({
    queryKey: ['clinics'],
    queryFn: listClinics,
  });
}
