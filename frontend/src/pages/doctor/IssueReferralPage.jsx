import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { usePatients, useServices, useIssueReferral } from '../../hooks/useDoctorData';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';

const TYPES = ['VISIT', 'ONLINE', 'TEST'];

function inThirtyDaysIso() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}
function tomorrowIso() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function IssueReferralPage() {
  const patientsQ = usePatients();
  const servicesQ = useServices();
  const issue = useIssueReferral();

  const minDate = useMemo(tomorrowIso, []);
  const defaultExpiry = useMemo(inThirtyDaysIso, []);
  const [serverError, setServerError] = useState(null);
  const [done, setDone] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { appointmentType: 'VISIT', expiresAt: defaultExpiry },
  });

  if (patientsQ.isLoading || servicesQ.isLoading)
    return <LoadingSpinner label="Loading..." />;
  if (patientsQ.isError) return <ErrorBanner error={patientsQ.error} />;
  if (servicesQ.isError) return <ErrorBanner error={servicesQ.error} />;

  const patients = patientsQ.data || [];
  const services = servicesQ.data || [];

  const onSubmit = async (v) => {
    setServerError(null);
    setDone(false);
    try {
      await issue.mutateAsync({
        patientId: Number(v.patientId),
        serviceId: Number(v.serviceId),
        appointmentType: v.appointmentType,
        expiresAt: v.expiresAt,
      });
      setDone(true);
      reset({
        appointmentType: 'VISIT',
        expiresAt: defaultExpiry,
        patientId: '',
        serviceId: '',
      });
    } catch (err) {
      setServerError(err);
    }
  };

  return (
    <section>
      <div className="page-head">
        <h2>Issue a referral</h2>
        <p>Create a referral so a patient can book an appointment with you.</p>
      </div>

      {done && (
        <div className="banner banner--ok" style={{ marginBottom: 16 }}>
          Referral issued. The patient can now book against it.
        </div>
      )}
      <ErrorBanner error={serverError} />

      <form className="form form--grid card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <h3>Referral details</h3>

        <label className="field">
          <span>Patient</span>
          <select {...register('patientId', { required: true })} defaultValue="">
            <option value="" disabled>
              Select a patient
            </option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.firstName} {p.lastName}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Service</span>
          <select {...register('serviceId', { required: true })} defaultValue="">
            <option value="" disabled>
              Select a service
            </option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Appointment type</span>
          <select {...register('appointmentType', { required: true })}>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t.charAt(0) + t.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Valid until</span>
          <input type="date" min={minDate} {...register('expiresAt', { required: true })} />
        </label>

        <button type="submit" className="btn btn--primary" disabled={issue.isPending}>
          {issue.isPending ? 'Issuing…' : 'Issue referral'}
        </button>
      </form>
    </section>
  );
}
