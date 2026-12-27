import { useQuery, useMutation } from '@tanstack/react-query';
import {
  createConsultation,
  getConsultation,
  updateConsultation,
  deleteConsultation,
} from '../api/consultations';

export const useCreateConsultation = () => useMutation({ mutationFn: createConsultation });
export const useUpdateConsultation = () => useMutation({ mutationFn: updateConsultation });
export const useDeleteConsultation = () => useMutation({ mutationFn: deleteConsultation });

// Fetch a single consultation by id (enabled only once an id is provided).
export function useConsultation(id) {
  return useQuery({
    queryKey: ['consultation', id],
    queryFn: () => getConsultation(id),
    enabled: !!id,
    retry: false,
  });
}
