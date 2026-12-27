import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useProfile, useUpdateProfile } from '../../hooks/useProfile';
import { resendVerification } from '../../api/auth';
import { normalizeError } from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import Badge from '../../components/Badge';
import { prettify } from '../../lib/ui';

export default function ProfilePage() {
  const { data: profile, isLoading, isError, error } = useProfile();
  const updateMutation = useUpdateProfile();
  const [serverError, setServerError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [resendState, setResendState] = useState('idle'); // idle | sending | sent | error
  const [resendMessage, setResendMessage] = useState('');
  const { register, handleSubmit, reset } = useForm();

  const onResend = async () => {
    setResendState('sending');
    setResendMessage('');
    try {
      await resendVerification();
      setResendState('sent');
    } catch (err) {
      setResendState('error');
      setResendMessage(normalizeError(err).message);
    }
  };

  // Fill the form once the profile loads.
  useEffect(() => {
    if (!profile) return;
    const p = profile.personalDetails || {};
    const a = profile.profileAddress || {};
    const c = profile.contactsDto || {};
    reset({
      name: p.name,
      lastName: p.lastName,
      birthDate: p.birthDate,
      gender: p.gender,
      citizenship: p.citizenship,
      photoUrl: p.photoUrl,
      email: c.email,
      phone: c.phone,
      street: a.street,
      houseNumber: a.houseNumber,
      apartment: a.apartment,
      city: a.city,
      state: a.state,
      zipCode: a.zipCode,
    });
  }, [profile, reset]);

  const onSubmit = async (v) => {
    setServerError(null);
    setSaved(false);
    const payload = {
      personalDetailsUpdateDto: {
        name: v.name,
        lastName: v.lastName,
        birthDate: v.birthDate,
        gender: v.gender,
        citizenship: v.citizenship,
        photoUrl: v.photoUrl,
      },
      profileAddressUpdateDto: {
        street: v.street,
        city: v.city,
        apartment: v.apartment,
        houseNumber: v.houseNumber,
        state: v.state,
        zipCode: v.zipCode,
      },
      contactsUpdateDto: {
        email: v.email,
        phone: v.phone,
      },
    };
    try {
      await updateMutation.mutateAsync(payload);
      setSaved(true);
    } catch (err) {
      setServerError(err);
    }
  };

  if (isLoading) return <LoadingSpinner label="Loading profile..." />;
  if (isError) return <ErrorBanner error={error} />;

  const field = (name, label, type = 'text') => (
    <label className="field">
      <span>{label}</span>
      <input type={type} {...register(name)} />
    </label>
  );

  return (
    <section className="profile">
      <div className="page-head profile__head">
        <div>
          <h2>My profile</h2>
          <p>Keep your personal and contact details up to date.</p>
        </div>
        <Badge status={profile.status}>
          {profile.status === 'ACTIVE' ? 'Verified' : prettify(profile.status)}
        </Badge>
      </div>
      {profile.status === 'UNVERIFIED' && (
        <div className="banner banner--warn">
          <span>Your email is unverified. Check your inbox to verify it.</span>
          {resendState === 'sent' ? (
            <span className="banner__note">
              A new verification email has been sent.
            </span>
          ) : (
            <button
              type="button"
              className="btn btn--link"
              onClick={onResend}
              disabled={resendState === 'sending'}
            >
              {resendState === 'sending' ? 'Sending…' : 'Resend email'}
            </button>
          )}
          {resendState === 'error' && (
            <span className="banner__note">{resendMessage}</span>
          )}
        </div>
      )}
      <ErrorBanner error={serverError} />
      {saved && <div className="banner banner--ok">Profile saved.</div>}

      <form
        className="form form--grid card"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <h3>Personal details</h3>
        {field('name', 'First name')}
        {field('lastName', 'Last name')}
        {field('birthDate', 'Birth date', 'date')}
        <label className="field">
          <span>Gender</span>
          <select {...register('gender')}>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="NOT_SPECIFIED">Not specified</option>
          </select>
        </label>
        {field('citizenship', 'Citizenship')}

        <h3>Contacts</h3>
        {field('email', 'Email', 'email')}
        {field('phone', 'Phone')}

        <h3>Address</h3>
        {field('street', 'Street')}
        {field('houseNumber', 'House number')}
        {field('apartment', 'Apartment')}
        {field('city', 'City')}
        {field('state', 'Country')}
        {field('zipCode', 'Zip code')}

        <button
          type="submit"
          className="btn btn--primary"
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </section>
  );
}
