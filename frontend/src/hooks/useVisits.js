import { useQuery } from '@tanstack/react-query';
import { listVisits } from '../api/visits';

export function useVisits(type) {
  return useQuery({
    queryKey: ['visits', type],
    queryFn: () => listVisits({ type }),
  });
}
