import { useMemo, useState } from 'react';
import { useClinics } from '../../hooks/useClinics';
import { useDoctors } from '../../hooks/useDoctors';
import { useClinicStatistics, useDoctorStatistics } from '../../hooks/useStatistics';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';

function isoDay(date) {
  return date.toISOString().slice(0, 10);
}

function StatBlock({ title, counts }) {
  if (!counts) return null;
  const rows = [
    ['Total', counts.total],
    ['Scheduled', counts.scheduled],
    ['Completed', counts.completed],
    ['Cancelled', counts.cancelled],
    ['Missed', counts.missed],
  ];
  return (
    <div style={{ marginBottom: 24 }}>
      <h3 className="section-title">{title}</h3>
      <div className="stat-grid">
        {rows.map(([label, value]) => (
          <article key={label} className="stat">
            <span className="stat__value">{value ?? 0}</span>
            <span className="stat__label">{label}</span>
          </article>
        ))}
      </div>
    </div>
  );
}

function LabResultsBlock({ results }) {
  if (!results) return null;
  const rows = [
    ['Processing', results.processing],
    ['Ready', results.ready],
    ['Failed', results.failed],
  ];
  return (
    <div style={{ marginBottom: 24 }}>
      <h3 className="section-title">Lab results</h3>
      <div className="stat-grid">
        {rows.map(([label, value]) => (
          <article key={label} className="stat">
            <span className="stat__value">{value ?? 0}</span>
            <span className="stat__label">{label}</span>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function AdminStatisticsPage() {
  const clinics = useClinics();
  const doctors = useDoctors();

  const today = useMemo(() => new Date(), []);
  const monthAgo = useMemo(() => new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), []);

  const [scope, setScope] = useState('clinic'); // 'clinic' | 'doctor'
  const [targetId, setTargetId] = useState('');
  const [startDay, setStartDay] = useState(isoDay(monthAgo));
  const [endDay, setEndDay] = useState(isoDay(today));
  const [range, setRange] = useState({ startDate: isoDay(monthAgo), endDate: isoDay(today) });

  const clinicStats = useClinicStatistics(scope === 'clinic' ? targetId : null, range);
  const doctorStats = useDoctorStatistics(scope === 'doctor' ? targetId : null, range);

  const active = scope === 'clinic' ? clinicStats : doctorStats;
  const data = active.data;

  const targets = scope === 'clinic' ? clinics.data || [] : doctors.data || [];
  const targetLabel = (t) => (scope === 'clinic' ? t.name : `${t.firstName} ${t.lastName}`);

  const apply = (e) => {
    e.preventDefault();
    setRange({ startDate: startDay, endDate: endDay });
  };

  const switchScope = (next) => {
    setScope(next);
    setTargetId('');
  };

  return (
    <section>
      <div className="page-head">
        <h2>Statistics</h2>
        <p>Visit, consultation and lab statistics for a clinic or doctor.</p>
      </div>

      <div className="chip-select" style={{ marginBottom: 14 }}>
        <button type="button" className={`chip${scope === 'clinic' ? ' chip--on' : ''}`} onClick={() => switchScope('clinic')}>
          By clinic
        </button>
        <button type="button" className={`chip${scope === 'doctor' ? ' chip--on' : ''}`} onClick={() => switchScope('doctor')}>
          By doctor
        </button>
      </div>

      <form className="form form--grid" onSubmit={apply} style={{ marginBottom: 18 }}>
        <label className="field">
          <span>{scope === 'clinic' ? 'Clinic' : 'Doctor'}</span>
          <select value={targetId} onChange={(e) => setTargetId(e.target.value)} required>
            <option value="">Select…</option>
            {targets.map((t) => (
              <option key={t.id} value={t.id}>
                {targetLabel(t)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>From</span>
          <input type="date" value={startDay} max={endDay} onChange={(e) => setStartDay(e.target.value)} />
        </label>
        <label className="field">
          <span>To</span>
          <input type="date" value={endDay} min={startDay} onChange={(e) => setEndDay(e.target.value)} />
        </label>
        <div className="field" style={{ justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn--primary" disabled={!targetId || active.isFetching}>
            {active.isFetching ? 'Loading…' : 'Apply'}
          </button>
        </div>
      </form>

      {!targetId && <p className="muted">Pick a {scope} and a date range to see statistics.</p>}
      {active.isError && <ErrorBanner error={active.error} />}
      {active.isLoading && targetId && <LoadingSpinner label="Loading statistics..." />}

      {data && (
        <>
          <StatBlock title="Visits" counts={data.visits && data.visits.stats} />
          <StatBlock
            title="Online consultations"
            counts={data.onlineConsultations && data.onlineConsultations.stats}
          />
          {scope === 'clinic' && data.lab && (
            <>
              <StatBlock title="Lab tests" counts={data.lab.tests} />
              <LabResultsBlock results={data.lab.results} />
            </>
          )}
        </>
      )}
    </section>
  );
}
