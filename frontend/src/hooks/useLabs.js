import { useQuery, useMutation } from '@tanstack/react-query';
import { getLabHistory, listLabTests, createLabOrder } from '../api/labs';

export function useLabHistory(page = 0) {
  return useQuery({
    queryKey: ['lab-history', page],
    queryFn: () => getLabHistory({ page, size: 10 }),
  });
}

export function useLabTests() {
  return useQuery({ queryKey: ['lab-tests'], queryFn: listLabTests });
}

export function useCreateLabOrder() {
  return useMutation({ mutationFn: createLabOrder });
}
