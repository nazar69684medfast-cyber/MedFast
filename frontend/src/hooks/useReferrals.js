import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMyReferrals } from '../api/referrals';
import { createAppointment, confirmAppointment } from '../api/appointments';

export function useReferrals() {
  return useQuery({ queryKey: ['referrals'], queryFn: getMyReferrals });
}

// Books an appointment: create the draft, then confirm it (which consumes the referral).
export function useBookAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ referralId, date, time }) => {
      const id = await createAppointment({ referralId, date, time });
      await confirmAppointment(id);
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['referrals'] });
      qc.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}
