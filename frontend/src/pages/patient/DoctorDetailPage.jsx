import { useParams, Link } from 'react-router-dom';
import { useDoctors } from '../../hooks/useDoctors';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import { initials } from '../../lib/ui';
import DoctorReviews from '../../components/DoctorReviews';

export default function DoctorDetailPage() {
  const { id } = useParams();
  const { data: doctors, isLoading, isError, error } = useDoctors();

  if (isLoading) return <LoadingSpinner label="Loading doctor..." />;
  if (isError) return <ErrorBanner error={error} />;

  const doctor = (doctors || []).find((d) => String(d.id) === String(id));
  if (!doctor) return <EmptyState message="Doctor not found." />;

  const specs = doctor.specializations || [];
  const clinics = doctor.clinics || [];

  return (
    <section>
      <div className="page-head">
        <Link to="/patient/doctors" className="back-link">
          ← Back to doctors
        </Link>
      </div>

      <div className="card doctor-detail">
        <div className="doctor-detail__head">
          <span className="avatar avatar--lg" aria-hidden="true">
            {initials(doctor.firstName, doctor.lastName)}
          </span>
          <div>
            <h2 style={{ margin: 0 }}>
              {doctor.firstName} {doctor.lastName}
            </h2>
            {clinics.length > 0 && (
              <p className="muted" style={{ margin: '2px 0 0' }}>
                {clinics.map((c) => c.name).join(', ')}
              </p>
            )}
          </div>
        </div>

        {doctor.bio && <p>{doctor.bio}</p>}

        {specs.length > 0 && (
          <div>
            <h3 className="section-title" style={{ marginBottom: 8 }}>
              Specializations
            </h3>
            <div className="tag-row">
              {specs.map((s) => (
                <span key={s.id || s.name} className="badge badge--info">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {(doctor.email || doctor.phoneNumber) && (
          <div>
            <h3 className="section-title" style={{ marginBottom: 8 }}>
              Contact
            </h3>
            {doctor.email && <p className="muted">{doctor.email}</p>}
            {doctor.phoneNumber && <p className="muted">{doctor.phoneNumber}</p>}
          </div>
        )}

        <p className="muted" style={{ fontSize: '0.85rem' }}>
          Appointments with this doctor are booked from a referral they issue. See
          your <Link to="/patient/book">referrals</Link>.
        </p>
      </div>

      <DoctorReviews doctorId={doctor.id} />
    </section>
  );
}
