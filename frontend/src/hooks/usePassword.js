import { useMutation } from '@tanstack/react-query';
import { changePassword } from '../api/account';

export function useChangePassword() {
  return useMutation({ mutationFn: changePassword });
}
