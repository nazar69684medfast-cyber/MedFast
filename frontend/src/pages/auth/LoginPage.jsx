import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { HOME_BY_ROLE } from '../../lib/roles';
import ErrorBanner from '../../components/ErrorBanner';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      const user = await signIn(values.email, values.password);
      const fallback = HOME_BY_ROLE[user.role] || '/';
      const to = location.state?.from?.pathname || fallback;
      navigate(to, { replace: true });
    } catch (err) {
      setServerError(err);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>Log in</h2>
      <ErrorBanner error={serverError} />

      <label className="field">
        <span>Email</span>
        <input
          type="email"
          autoComplete="username"
          {...register('email', { required: 'Email is required' })}
        />
        {errors.email && <small className="field__error">{errors.email.message}</small>}
      </label>

      <label className="field">
        <span>Password</span>
        <input
          type="password"
          autoComplete="current-password"
          {...register('password', { required: 'Password is required' })}
        />
        {errors.password && (
          <small className="field__error">{errors.password.message}</small>
        )}
      </label>

      <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
        {isSubmitting ? 'Logging in...' : 'Log in'}
      </button>

      <p className="form__foot">
        <Link to="/forgot-password">Forgot password?</Link>
      </p>

      <p className="form__foot">
        No account? <Link to="/register">Register as a patient</Link>
      </p>
    </form>
  );
}
