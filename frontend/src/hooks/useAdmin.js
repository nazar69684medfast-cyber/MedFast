import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPlatformStatistics, listUsers, updateUser } from '../api/admin';

// ISO date (yyyy-mm-dd) offset from today by `days` (negative = past).
function isoDaysFromToday(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// Window spans a year back and a year ahead so upcoming (confirmed) appointments
// are counted too, not just past ones.
export function usePlatformStatistics(days = 365) {
  const startDate = isoDaysFromToday(-days);
  const endDate = isoDaysFromToday(days);
  return useQuery({
    queryKey: ['admin-statistics', startDate, endDate],
    queryFn: () => getPlatformStatistics({ startDate, endDate }),
  });
}

export function useUsers(page = 0) {
  return useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => listUsers({ page, size: 20 }),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateUser(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
}
