import { useState } from 'react';
import { useChangePassword } from '../hooks/usePassword';
import ErrorBanner from './ErrorBanner';

const EMPTY = { currentPassword: '', newPassword: '', repeatPassword: '' };

export default function ChangePasswordForm() {
  const [form, setForm] = useState(EMPTY);
  const [localError, setLocalError] = useState('');
  const [done, setDone] = useState(false);
  const mutation = useChangePassword();

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setLocalError('');
    setDone(false);
  };

  const submit = (e) => {
    e.preventDefault();
    setDone(false);
    if (form.newPassword.length < 8) {
      setLocalError('New password must be at least 8 characters.');
      return;
    }
    if (form.newPassword !== form.repeatPassword) {
      setLocalError('New password and confirmation do not match.');
      return;
    }
    setLocalError('');
    mutation.mutate(form, {
      onSuccess: () => {
        setForm(EMPTY);
        setDone(true);
      },
    });
  };

  return (
    <form className="form form--grid card" onSubmit={submit}>
      <h3>Change password</h3>

      <label className="field">
        <span>Current password</span>
        <input
          type="password"
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={set('currentPassword')}
          required
        />
      </label>
      <label className="field">
        <span>New password</span>
        <input
          type="password"
          autoComplete="new-password"
          value={form.newPassword}
          onChange={set('newPassword')}
          minLength={8}
          required
        />
      </label>
      <label className="field">
        <span>Confirm new password</span>
        <input
          type="password"
          autoComplete="new-password"
          value={form.repeatPassword}
          onChange={set('repeatPassword')}
          minLength={8}
          required
        />
      </label>

      {localError && <div className="form-note form-note--error">{localError}</div>}
      {mutation.isError && <ErrorBanner error={mutation.error} />}
      {done && <div className="form-note form-note--ok">Password changed successfully.</div>}

      <button type="submit" className="btn btn--primary" disabled={mutation.isPending}>
        {mutation.isPending ? 'Saving…' : 'Change password'}
      </button>
    </form>
  );
}
