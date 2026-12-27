import { Link } from 'react-router-dom';
import { useDoctorSchedule, useAppointmentAction } from '../../hooks/useAppointments';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';
import { prettify } from '../../lib/ui';

// Which actions a doctor can take, by current status.
const ACTIONS = {
  SCHEDULED: [{ action: 'cancel', label: 'Cancel', tone: 'ghost' }],
  SCHEDULED_CONFIRMED: [
    { action: 'start', label: 'Start', tone: 'primary' },
    { action: 'miss', label: 'Missed', tone: 'ghost' },
    { action: 'cancel', label: 'Cancel', tone: 'ghost' },
  ],
  IN_CONSULTATION: [{ action: 'complete', label: 'Complete', tone: 'primary' }],
};

function RowActions({ id, status }) {
  const start = useAppointmentAction('start');
  const complete = useAppointmentAction('complete');
  const miss = useAppointmentAction('miss');
  const cancel = useAppointmentAction('cancel');
  const byAction = { start, complete, miss, cancel };

  const actions = ACTIONS[status] || [];
  if (actions.length === 0) return <span className="muted">—</span>;

  const busy = Object.values(byAction).some((m) => m.isPending);

  return (
    <div className="row-actions">
      {actions.map(({ action, label, tone }) => (
        <button
          key={action}
          type="button"
          className={`btn btn--${tone} btn--sm`}
          disabled={busy}
          onClick={() => byAction[action].mutate(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function DoctorSchedulePage() {
  const { data, isLoading, isError, error } = useDoctorSchedule(0);

  if (isLoading) return <LoadingSpinner label="Loading schedule..." />;
  if (isError) return <ErrorBanner error={error} />;

  const items = (data && data.content) || [];

  if (items.length === 0)
    return (
      <section>
        <div className="page-head">
          <h2>My schedule</h2>
          <p>Appointments patients booked with your referrals.</p>
        </div>
        <EmptyState message="No appointments booked with your referrals yet." />
        <div style={{ marginTop: 16 }}>
          <Link to="/doctor/referrals" className="btn btn--primary">
            Issue a referral
          </Link>
        </div>
      </section>
    );

  return (
    <section>
      <div className="page-head">
        <h2>My schedule</h2>
        <p>Appointments patients booked with your referrals.</p>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Patient</th>
              <th>Service</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id}>
                <td>{a.date}</td>
                <td>{a.time}</td>
                <td>{a.patientName}</td>
                <td>{a.serviceName}</td>
                <td style={{ textTransform: 'capitalize' }}>{prettify(a.type)}</td>
                <td>
                  <Badge status={a.status} />
                </td>
                <td>
                  <RowActions id={a.id} status={a.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
