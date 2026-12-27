import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { usePlatformStatistics } from '../../hooks/useAdmin';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import { IconUser, IconDoctors, IconClipboard, IconInbox, IconCalendar, IconDashboard } from '../../components/icons';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data, isLoading, isError, error } = usePlatformStatistics(365);

  const counts = (data && data.appointments && data.appointments.stats) || {};
  const total = counts.total ?? 0;
  const scheduled = counts.scheduled ?? 0;
  const completed = counts.completed ?? 0;
  const cancelled = counts.cancelled ?? 0;
  const missed = counts.missed ?? 0;
  // The backend buckets count only draft "SCHEDULED"; confirmed/in-progress
  // appointments fall into total but no named bucket, so derive them.
  const confirmed = Math.max(0, total - scheduled - completed - cancelled - missed);

  const stats = [
    { key: 'total', label: 'Total appointments', value: total },
    { key: 'scheduled', label: 'Scheduled (draft)', value: scheduled },
    { key: 'confirmed', label: 'Confirmed / upcoming', value: confirmed },
    { key: 'completed', label: 'Completed', value: completed },
    { key: 'cancelled', label: 'Cancelled', value: cancelled },
    { key: 'missed', label: 'Missed', value: missed },
  ];

  return (
    <section>
      <div className="hero">
        <h2>Admin console</h2>
        <p>{user.email}</p>
      </div>

      <h3 className="section-title">Appointments — past &amp; upcoming 12 months</h3>
      {isLoading && <LoadingSpinner label="Loading statistics..." />}
      {isError && <ErrorBanner error={error} />}
      {!isLoading && !isError && (
        <div className="stat-grid">
          {stats.map(({ key, label, value }) => (
            <article key={key} className="stat">
              <span className="stat__value">{value}</span>
              <span className="stat__label">{label}</span>
            </article>
          ))}
        </div>
      )}

      <h3 className="section-title" style={{ marginTop: 28 }}>
        Management
      </h3>
      <div className="card-grid">
        <Link className="tile" to="/admin/users">
          <span className="tile__icon" aria-hidden="true">
            <IconUser />
          </span>
          <h3>Users</h3>
          <p>Browse registered patients, doctors and admins.</p>
        </Link>
        <Link className="tile" to="/admin/doctors">
          <span className="tile__icon" aria-hidden="true">
            <IconDoctors />
          </span>
          <h3>Doctors</h3>
          <p>Add, edit and remove the clinic's doctors.</p>
        </Link>
        <Link className="tile" to="/admin/services">
          <span className="tile__icon" aria-hidden="true">
            <IconClipboard />
          </span>
          <h3>Services</h3>
          <p>Create, edit and remove the clinic's provided services.</p>
        </Link>
        <Link className="tile" to="/admin/specializations">
          <span className="tile__icon" aria-hidden="true">
            <IconInbox />
          </span>
          <h3>Specializations</h3>
          <p>Manage specializations and the services they cover.</p>
        </Link>
        <Link className="tile" to="/admin/purchases">
          <span className="tile__icon" aria-hidden="true">
            <IconCalendar />
          </span>
          <h3>Purchases</h3>
          <p>Revenue and transactions over a date range.</p>
        </Link>
        <Link className="tile" to="/admin/statistics">
          <span className="tile__icon" aria-hidden="true">
            <IconDashboard />
          </span>
          <h3>Statistics</h3>
          <p>Visit, consultation and lab stats per clinic or doctor.</p>
        </Link>
      </div>
    </section>
  );
}
