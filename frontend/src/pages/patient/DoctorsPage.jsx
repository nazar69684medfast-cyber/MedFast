import { Link } from 'react-router-dom';
import { useDoctors } from '../../hooks/useDoctors';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import { initials } from '../../lib/ui';

export default function DoctorsPage() {
  const { data: doctors, isLoading, isError, error } = useDoctors();

  if (isLoading) return <LoadingSpinner label="Loading doctors..." />;
  if (isError) return <ErrorBanner error={error} />;
  if (!doctors || doctors.length === 0)
    return <EmptyState message="No doctors available yet." />;

  return (
    <section>
      <div className="page-head">
        <h2>Doctors</h2>
        <p>Browse our specialists and their clinics.</p>
      </div>

      <div className="card-grid">
        {doctors.map((d) => {
          const specs = d.specializations || [];
          const clinics = d.clinics || [];
          return (
            <Link key={d.id} to={`/patient/doctors/${d.id}`} className="tile">
              <div className="doctor-card__head">
                <span className="avatar avatar--lg" aria-hidden="true">
                  {initials(d.firstName, d.lastName)}
                </span>
                <div>
                  <h3 className="doctor-card__name">
                    {d.firstName} {d.lastName}
                  </h3>
                  {clinics.length > 0 && (
                    <p className="muted" style={{ fontSize: '0.85rem' }}>
                      {clinics.map((c) => c.name).join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {d.bio && <p>{d.bio}</p>}

              {specs.length > 0 && (
                <div className="tag-row">
                  {specs.map((s) => (
                    <span key={s.id || s.name} className="badge badge--info">
                      {s.name}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
