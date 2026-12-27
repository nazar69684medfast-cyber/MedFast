import { Link } from 'react-router-dom';
import { useLabHistory } from '../../hooks/useLabs';
import { useReferrals } from '../../hooks/useReferrals';
import { useVisitSummaries, useDeleteVisitSummary } from '../../hooks/useVisitSummaries';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';
import VisitSummaryCard from '../../components/VisitSummaryCard';
import { prettify } from '../../lib/ui';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString();
}

export default function RecordsPage() {
  const labs = useLabHistory(0);
  const referrals = useReferrals();
  const summaries = useVisitSummaries();
  const deleteSummary = useDeleteVisitSummary();

  if (labs.isLoading || referrals.isLoading) return <LoadingSpinner label="Loading records..." />;

  // Flatten lab history (appointment -> its tests) into result rows.
  const history = (labs.data && labs.data.content) || [];
  const results = history.flatMap((h) =>
    (h.tests || []).map((t) => ({ ...t, date: h.date }))
  );
  const prescriptions = referrals.data || [];

  return (
    <section>
      <div className="page-head">
        <h2>My records</h2>
        <p>Your lab results, active prescriptions and visit summaries.</p>
      </div>

      <h3 className="section-title">Lab results</h3>
      {labs.isError && <ErrorBanner error={labs.error} />}
      {!labs.isError &&
        (results.length === 0 ? (
          <EmptyState message="No lab results yet." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Test</th>
                  <th>Status</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td>{formatDate(r.date)}</td>
                    <td>{r.testName}</td>
                    <td>
                      <Badge status={r.status} />
                    </td>
                    <td>
                      {r.resultUrl ? (
                        <a href={r.resultUrl} target="_blank" rel="noreferrer" className="btn btn--link">
                          View
                        </a>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      <h3 className="section-title" style={{ marginTop: 28 }}>
        Active prescriptions
      </h3>
      {referrals.isError && <ErrorBanner error={referrals.error} />}
      {!referrals.isError &&
        (prescriptions.length === 0 ? (
          <EmptyState message="No active prescriptions." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Doctor</th>
                  <th>Type</th>
                  <th>Expires</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((p) => (
                  <tr key={p.id}>
                    <td>{p.serviceName}</td>
                    <td>{p.doctorName}</td>
                    <td style={{ textTransform: 'capitalize' }}>{prettify(p.appointmentType)}</td>
                    <td>{formatDate(p.expiresAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to="/patient/book" className="btn btn--ghost btn--sm">
                        Book
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      <h3 className="section-title" style={{ marginTop: 28 }}>
        Visit summaries
      </h3>
      {summaries.isError && <ErrorBanner error={summaries.error} />}
      {deleteSummary.isError && <ErrorBanner error={deleteSummary.error} />}
      {summaries.isLoading && <LoadingSpinner label="Loading summaries..." />}
      {summaries.data &&
        (summaries.data.length === 0 ? (
          <EmptyState message="No visit summaries yet. Describe your symptoms to the assistant and save the summary." />
        ) : (
          <div className="card-grid">
            {summaries.data.map((s) => (
              <VisitSummaryCard
                key={s.id}
                summary={s}
                actions={
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    disabled={deleteSummary.isPending}
                    onClick={() => {
                      if (window.confirm('Delete this visit summary?')) deleteSummary.mutate(s.id);
                    }}
                  >
                    Delete
                  </button>
                }
              />
            ))}
          </div>
        ))}
    </section>
  );
}
