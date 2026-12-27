import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyEmail } from '../../api/auth';
import { useAuth } from '../../auth/AuthContext';
import { HOME_BY_ROLE } from '../../lib/roles';
import { normalizeError } from '../../api/client';

// Landing page for the link in the verification email:
// /verify?token=... — calls the backend, then shows the outcome.
export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { user } = useAuth();
  const [state, setState] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    if (!token) {
      setState('error');
      setMessage('This verification link is missing its token.');
      return;
    }

    verifyEmail(token)
      .then(() => setState('success'))
      .catch((err) => {
        setState('error');
        setMessage(normalizeError(err).message);
      });
  }, [token]);

  const homeTo = user ? HOME_BY_ROLE[user.role] || '/' : '/login';
  const homeLabel = user ? 'Go to dashboard' : 'Go to login';

  return (
    <section className="verify">
      <h2>Email verification</h2>

      {state === 'verifying' && <p>Verifying your email…</p>}

      {state === 'success' && (
        <>
          <div className="banner banner--ok">
            Your email has been verified. You can now use all features.
          </div>
          <Link className="btn btn--primary" to={homeTo}>
            {homeLabel}
          </Link>
        </>
      )}

      {state === 'error' && (
        <>
          <div className="banner banner--warn">
            {message || 'We could not verify your email.'}
          </div>
          <p className="form__foot">
            The link may be invalid or expired. Open your profile and request a
            new verification email.
          </p>
          <Link className="btn btn--primary" to={homeTo}>
            {homeLabel}
          </Link>
        </>
      )}
    </section>
  );
}
