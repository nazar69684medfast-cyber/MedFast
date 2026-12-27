import { useMutation } from '@tanstack/react-query';
import { createCheckout } from '../api/payment';

export function useCreateCheckout() {
  return useMutation({ mutationFn: createCheckout });
}
