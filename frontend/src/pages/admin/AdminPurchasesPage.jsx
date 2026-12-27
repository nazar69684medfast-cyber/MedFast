import { useMemo, useState } from 'react';
import { usePurchaseReport } from '../../hooks/usePurchases';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';

// Status -> badge tone for payment states that aren't in the shared tone map.
const STATUS_TONE = { SUCCESS: 'ok', FAILED: 'error', REFUNDED: 'warn' };

function isoDay(date) {
  return date.toISOString().slice(0, 10);
}

function formatDateTime(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
}

export default function AdminPurchasesPage() {
  const today = useMemo(() => new Date(), []);
  const monthAgo = useMemo(() => new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), []);

  const [fromDay, setFromDay] = useState(isoDay(monthAgo));
  const [toDay, setToDay] = useState(isoDay(today));

  // Applied range drives the query; the inputs stage the next range.
  const [range, setRange] = useState({
    from: `${isoDay(monthAgo)}T00:00:00`,
    to: `${isoDay(today)}T23:59:59`,
  });

  const { data, isLoading, isError, error, isFetching } = usePurchaseReport(range);

  const apply = (e) => {
    e.preventDefault();
    setRange({ from: `${fromDay}T00:00:00`, to: `${toDay}T23:59:59` });
  };

  const report = data || {};
  const transactions = (report.transactions && report.transactions.content) || [];

  return (
    <section>
      <div className="page-head">
        <h2>Purchases</h2>
        <p>Revenue and transactions over a date range.</p>
      </div>

      <form className="form form--grid" onSubmit={apply} style={{ marginBottom: 18 }}>
        <label className="field">
          <span>From</span>
          <input type="date" value={fromDay} max={toDay} onChange={(e) => setFromDay(e.target.value)} />
        </label>
        <label className="field">
          <span>To</span>
          <input type="date" value={toDay} min={fromDay} onChange={(e) => setToDay(e.target.value)} />
        </label>
        <div className="field" style={{ justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn--primary" disabled={isFetching}>
            {isFetching ? 'Loading…' : 'Apply'}
          </button>
        </div>
      </form>

      {isError && <ErrorBanner error={error} />}
      {isLoading && <LoadingSpinner label="Loading report..." />}

      {!isLoading && !isError && (
        <>
          <div className="stat-grid">
            <article className="stat">
              <span className="stat__value">${report.totalAmount ?? 0}</span>
              <span className="stat__label">Total amount</span>
            </article>
            <article className="stat">
              <span className="stat__value">{report.completedPurchasesCount ?? 0}</span>
              <span className="stat__label">Completed payments</span>
            </article>
            <article className="stat">
              <span className="stat__value">{report.canceledPurchasesCount ?? 0}</span>
              <span className="stat__label">Failed payments</span>
            </article>
          </div>

          <h3 className="section-title" style={{ marginTop: 28 }}>
            Transactions
          </h3>

          {transactions.length === 0 ? (
            <EmptyState message="No transactions in this period." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Patient</th>
                    <th>Service</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td>{formatDateTime(t.createdAt)}</td>
                      <td>#{t.patientId}</td>
                      <td>#{t.serviceId}</td>
                      <td>
                        {t.amount} {String(t.currency || '').toUpperCase()}
                      </td>
                      <td>
                        <Badge tone={STATUS_TONE[t.status] || 'neutral'} status={t.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
