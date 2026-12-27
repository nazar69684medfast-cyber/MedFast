import { api } from './client';

// Creates a Stripe Checkout Session and returns the hosted payment page URL.
// The backend takes the patient from the auth token, so only serviceId/currency
// are sent here.
export const createCheckout = ({ serviceId, currency = 'usd' }) =>
  api.post('/payment/checkout', { serviceId, currency });
