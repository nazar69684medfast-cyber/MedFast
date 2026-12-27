import { api } from './client';

// Active referrals issued to the current patient (the API calls them "prescriptions").
export const getMyReferrals = () => api.get('/prescriptions');

// Doctor issues a referral for a patient.
export const issueReferral = (payload) => api.post('/prescriptions', payload);
