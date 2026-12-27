import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useMyAppointments,
  useCancelAppointment,
  useUpdateAppointment,
} from '../../hooks/useAppointments';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';
import { prettify } from '../../lib/ui';

// Statuses a patient is still allowed to cancel or reschedule.
const CANCELLABLE = new Set(['SCHEDULED', 'SCHEDULED_CONFIRMED']);

// Tomorrow as yyyy-mm-dd — the backend requires a strictly future date.
function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function AppointmentsPage() {
  const { data, isLoading, isError, error } = useMyAppointments(0);
  const cancel = useCancelAppointment();
  const update = useUpdateAppointment();

  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ date: '', time: '' });

  if (isLoading) return <LoadingSpinner label="Loading appointments..." />;
  if (isError) return <ErrorBanner error={error} />;

  const items = (data && data.content) || [];

  const startEdit = (a) => {
    setEditId(a.id);
    setForm({ date: '', time: a.time ? String(a.time).slice(0, 5) : '' });
  };

  const saveEdit = (a) => {
    update.mutate(
      {
        id: a.id,
        payload: {
          date: form.date,
          time: form.time.length === 5 ? `${form.time}:00` : form.time,
          status: a.status,
        },
      },
      { onSuccess: () => setEditId(null) }
    );
  };

  if (items.length === 0)
    return (
      <section>
        <div className="page-head">
          <h2>My appointments</h2>
          <p>Your upcoming and past visits.</p>
        </div>
        <EmptyState message="You have no appointments yet." />
        <div style={{ marginTop: 16 }}>
          <Link to="/patient/book" className="btn btn--primary">
            Book an appointment
          </Link>
        </div>
      </section>
    );

  return (
    <section>
      <div className="page-head">
        <h2>My appointments</h2>
        <p>Your upcoming and past visits.</p>
      </div>

      {cancel.isError && <ErrorBanner error={cancel.error} />}
      {update.isError && <ErrorBanner error={update.error} />}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Type</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id}>
                <td>{a.date}</td>
                <td>{a.time}</td>
                <td style={{ textTransform: 'capitalize' }}>{prettify(a.type)}</td>
                <td>
                  <Badge status={a.status} />
                </td>
                <td style={{ textAlign: 'right' }}>
                  {CANCELLABLE.has(a.status) && editId !== a.id && (
                    <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => startEdit(a)}
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        disabled={cancel.isPending}
                        onClick={() => cancel.mutate(a.id)}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  {editId === a.id && (
                    <div className="row-actions" style={{ justifyContent: 'flex-end', gap: 8 }}>
                      <input
                        type="date"
                        value={form.date}
                        min={tomorrow()}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                      />
                      <input
                        type="time"
                        value={form.time}
                        onChange={(e) => setForm({ ...form, time: e.target.value })}
                      />
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        disabled={update.isPending || !form.date || !form.time}
                        onClick={() => saveEdit(a)}
                      >
                        {update.isPending ? 'Saving…' : 'Save'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setEditId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
