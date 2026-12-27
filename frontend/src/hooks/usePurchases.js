import { useQuery } from '@tanstack/react-query';
import { getPurchaseReport } from '../api/purchases';

export function usePurchaseReport({ from, to }) {
  return useQuery({
    queryKey: ['purchase-report', from, to],
    queryFn: () => getPurchaseReport({ from, to }),
    enabled: !!from && !!to,
  });
}
