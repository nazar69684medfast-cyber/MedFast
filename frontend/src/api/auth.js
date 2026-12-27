import { api } from './client';

export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const logout = (refreshToken) =>
  api.post('/auth/logout', { refreshToken });

export const registerPatient = (payload) =>
  api.post('/registration', payload);

export const verifyEmail = (token) =>
  api.get('/auth/verify', { params: { token } });

export const resendVerification = () =>
  api.post('/auth/resend-verification');
