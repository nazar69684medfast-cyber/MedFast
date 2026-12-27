import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listVisitSummaries, saveVisitSummary, deleteVisitSummary } from '../api/chatbot';

export function useVisitSummaries() {
  return useQuery({ queryKey: ['visit-summaries'], queryFn: listVisitSummaries });
}

export function useSaveVisitSummary() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: saveVisitSummary,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['visit-summaries'] }),
  });
}

export function useDeleteVisitSummary() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteVisitSummary,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['visit-summaries'] }),
  });
}
