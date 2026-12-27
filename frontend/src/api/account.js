import { api } from './client';

export const changePassword = ({ currentPassword, newPassword, repeatPassword }) =>
  api.post('/account/change-password', { currentPassword, newPassword, repeatPassword });

// --- Forgot-password flow (public) ---
export const requestPasswordReset = (email) =>
  api.post('/account/password-reset/request', { email });

// Returns { resetToken }.
export const verifyResetCode = ({ email, code }) =>
  api.post('/account/password-reset/verify', { email, code });

export const confirmPasswordReset = ({ resetToken, newPassword, repeatPassword }) =>
  api.post('/account/password-reset/confirm', { resetToken, newPassword, repeatPassword });
