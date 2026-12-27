import { useQuery, useMutation } from '@tanstack/react-query';
import { getPatients } from '../api/patients';
import { getServices } from '../api/services';
import { issueReferral } from '../api/referrals';

export function usePatients() {
  return useQuery({ queryKey: ['patients'], queryFn: getPatients });
}

export function useServices() {
  return useQuery({ queryKey: ['services'], queryFn: getServices });
}

export function useIssueReferral() {
  return useMutation({ mutationFn: issueReferral });
}
