import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  requestPasswordReset,
  verifyResetCode,
  confirmPasswordReset,
} from '../../api/account';
import { normalizeError } from '../../api/client';
import ErrorBanner from '../../components/ErrorBanner';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 email, 2 code, 3 new password, 4 done
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState(null);
  const [localError, setLocalError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setError(null);
    setLocalError('');
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(normalizeError(err));
    } finally {
      setBusy(false);
    }
  };

  const submitEmail = (e) => {
    e.preventDefault();
    run(async () => {
      await requestPasswordReset(email);
      setStep(2);
    });
  };

  const submitCode = (e) => {
    e.preventDefault();
    run(async () => {
      const res = await verifyResetCode({ email, code });
      setResetToken(res?.resetToken || '');
      setStep(3);
    });
  };

  const submitNewPassword = (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setLocalError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== repeatPassword) {
      setLocalError('New password and confirmation do not match.');
      return;
    }
    run(async () => {
      await confirmPasswordReset({ resetToken, newPassword, repeatPassword });
      setStep(4);
    });
  };

  const resend = () =>
    run(async () => {
      await requestPasswordReset(email);
    });

  return (
    <div className="form">
      <h2>Reset password</h2>
      <ErrorBanner error={error} />
      {localError && <div className="form-note form-note--error">{localError}</div>}

      {step === 1 && (
        <form onSubmit={submitEmail} noValidate>
          <p className="muted">Enter your account email and we'll send you a reset code.</p>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset code'}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={submitCode} noValidate>
          <p className="muted">
            We sent a code to <strong>{email}</strong>. Enter it below.
          </p>
          <label className="field">
            <span>Reset code</span>
            <input value={code} onChange={(e) => setCode(e.target.value)} required />
          </label>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Verifying…' : 'Verify code'}
          </button>
          <p className="form__foot">
            Didn't get it?{' '}
            <button type="button" className="btn--link" onClick={resend} disabled={busy}>
              Resend code
            </button>
          </p>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={submitNewPassword} noValidate>
          <p className="muted">Choose a new password.</p>
          <label className="field">
            <span>New password</span>
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>
          <label className="field">
            <span>Confirm new password</span>
            <input
              type="password"
              autoComplete="new-password"
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Saving…' : 'Reset password'}
          </button>
        </form>
      )}

      {step === 4 && (
        <>
          <div className="form-note form-note--ok">
            Your password has been reset. You can now log in with the new password.
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate('/login', { replace: true })}
          >
            Go to login
          </button>
        </>
      )}

      <p className="form__foot">
        Remembered it? <Link to="/login">Back to login</Link>
      </p>
    </div>
  );
}
