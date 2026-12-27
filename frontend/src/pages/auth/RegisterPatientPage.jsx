import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { registerPatient } from '../../api/auth';
import ErrorBanner from '../../components/ErrorBanner';

// Minimal patient self-registration mapped to POST /registration
// (person + address). Kept simple on purpose.
export default function RegisterPatientPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState(null);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (v) => {
    setServerError(null);
    const payload = {
      person: {
        name: v.name,
        lastName: v.lastName,
        birthDate: v.birthDate,
        gender: v.gender,
        rawPassword: v.password,
        email: v.email,
        phoneNumber: v.phoneNumber,
        citizenship: v.citizenship,
      },
      address: {
        street: v.street,
        city: v.city,
        apartment: v.apartment,
        houseNumber: v.houseNumber,
        state: v.state,
        zipCode: v.zipCode,
        phoneNumber: v.phoneNumber,
      },
    };
    try {
      await registerPatient(payload);
      setDone(true);
    } catch (err) {
      setServerError(err);
    }
  };

  if (done) {
    return (
      <div className="form">
        <h2>Check your email</h2>
        <p>
          Your account was created. Please verify your email, then{' '}
          <Link to="/login">log in</Link>.
        </p>
      </div>
    );
  }

  const text = (name, label, opts = {}) => (
    <label className="field">
      <span>{label}</span>
      <input type={opts.type || 'text'} {...register(name, opts.rules)} />
      {errors[name] && <small className="field__error">{errors[name].message}</small>}
    </label>
  );

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>Register</h2>
      <ErrorBanner error={serverError} />

      {text('name', 'First name', { rules: { required: 'Required' } })}
      {text('lastName', 'Last name', { rules: { required: 'Required' } })}
      {text('email', 'Email', { type: 'email', rules: { required: 'Required' } })}
      {text('password', 'Password', {
        type: 'password',
        rules: { required: 'Required', minLength: { value: 8, message: 'Min 8 characters' } },
      })}
      {text('birthDate', 'Birth date', { type: 'date', rules: { required: 'Required' } })}

      <label className="field">
        <span>Gender</span>
        <select {...register('gender', { required: 'Required' })} defaultValue="">
          <option value="" disabled>
            Select...
          </option>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="NOT_SPECIFIED">Not specified</option>
        </select>
        {errors.gender && <small className="field__error">{errors.gender.message}</small>}
      </label>

      {text('citizenship', 'Citizenship', { rules: { required: 'Required' } })}
      {text('phoneNumber', 'Phone number', { rules: { required: 'Required' } })}
      {text('street', 'Street', { rules: { required: 'Required' } })}
      {text('houseNumber', 'House number', { rules: { required: 'Required' } })}
      {text('apartment', 'Apartment')}
      {text('city', 'City', { rules: { required: 'Required' } })}
      {text('state', 'Country', { rules: { required: 'Required' } })}
      {text('zipCode', 'Zip code', { rules: { required: 'Required' } })}

      <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
        {isSubmitting ? 'Creating...' : 'Create account'}
      </button>
      <p className="form__foot">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </form>
  );
}
