import { useState } from 'react';
import { useVisits } from '../../hooks/useVisits';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';

const TABS = [
  { key: 'UPCOMING', label: 'Upcoming' },
  { key: 'PAST', label: 'Past' },
];

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString();
}

function formatTime(value) {
  // Backend sends a LocalTime like "14:30:00"; show HH:mm.
  if (!value) return '';
  return String(value).slice(0, 5);
}

export default function VisitsPage() {
  const [type, setType] = useState('UPCOMING');
  const { data, isLoading, isError, error, isFetching } = useVisits(type);

  const visits = (data && data.content) || [];

  return (
    <section>
      <div className="page-head">
        <h2>Visits</h2>
        <p>Your upcoming and past clinic visits.</p>
      </div>

      <div className="chip-select" style={{ marginBottom: 18 }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`chip${type === t.key ? ' chip--on' : ''}`}
            onClick={() => setType(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isError && <ErrorBanner error={error} />}
      {isLoading ? (
        <LoadingSpinner label="Loading visits..." />
      ) : visits.length === 0 ? (
        <EmptyState message={type === 'UPCOMING' ? 'No upcoming visits.' : 'No past visits.'} />
      ) : (
        <div className="table-wrap" style={{ opacity: isFetching ? 0.6 : 1 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Doctor</th>
                <th>Clinic</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visits.map((v, i) => (
                <tr key={`${v.date}-${v.time}-${i}`}>
                  <td>{formatDate(v.date)}</td>
                  <td>{formatTime(v.time)}</td>
                  <td>
                    {v.doctorFirstName} {v.doctorLastName}
                  </td>
                  <td>
                    {v.clinicName}
                    {v.city ? `, ${v.city}` : ''}
                  </td>
                  <td>
                    <Badge status={v.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
