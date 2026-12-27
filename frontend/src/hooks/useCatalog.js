import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listServices,
  createService,
  updateService,
  deleteService,
  listSpecializations,
  createSpecialization,
  updateSpecialization,
  deleteSpecialization,
} from '../api/catalog';

export function useServices() {
  return useQuery({ queryKey: ['services'], queryFn: listServices });
}

export function useSpecializations() {
  return useQuery({ queryKey: ['specializations'], queryFn: listSpecializations });
}

// Generic CRUD mutations that refresh both catalogs (they reference each other).
function useCatalogMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['services'] });
      qc.invalidateQueries({ queryKey: ['specializations'] });
    },
  });
}

export const useCreateService = () => useCatalogMutation(createService);
export const useUpdateService = () =>
  useCatalogMutation(({ id, payload }) => updateService(id, payload));
export const useDeleteService = () => useCatalogMutation(deleteService);

export const useCreateSpecialization = () => useCatalogMutation(createSpecialization);
export const useUpdateSpecialization = () =>
  useCatalogMutation(({ id, payload }) => updateSpecialization(id, payload));
export const useDeleteSpecialization = () => useCatalogMutation(deleteSpecialization);
