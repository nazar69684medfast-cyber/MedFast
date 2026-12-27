import { useMutation, useQueryClient } from '@tanstack/react-query';
import { registerDoctor, updateDoctor, deleteDoctor } from '../api/doctors';

function useDoctorMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['doctors'] }),
  });
}

export const useRegisterDoctor = () => useDoctorMutation(registerDoctor);
export const useUpdateDoctor = () =>
  useDoctorMutation(({ id, payload }) => updateDoctor(id, payload));
export const useDeleteDoctor = () => useDoctorMutation(deleteDoctor);
