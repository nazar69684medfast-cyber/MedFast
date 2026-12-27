import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { usePatients } from '../../hooks/usePatients';
import { useDoctors } from '../../hooks/useDoctors';
import {
  useCreateConsultation,
  useConsultation,
  useDeleteConsultation,
} from '../../hooks/useConsultations';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import Badge from '../../components/Badge';

const EMPTY = { patientId: '', date: '', time: '', meetingLink: '', status: 'SCHEDULED' };

function fmtTime(v) {
  return v ? String(v).slice(0, 5) : '';
}

export default function OnlineConsultationsPage() {
  const { user } = useAuth();
  const patients = usePatients();
  const doctors = useDoctors();
  const create = useCreateConsultation();
  const del = useDeleteConsultation();

  const [form, setForm] = useState(EMPTY);
  const [done, setDone] = useState(false);
  const [lookupId, setLookupId] = useState('');
  const [activeId, setActiveId] = useState(null);

  const detail = useConsultation(activeId);

  const patientList = patients.data || [];
  // The POST needs the doctor's entity id; resolve it from the current user id.
  const myDoctor = (doctors.data || []).find((d) => d.userId === user.id);

  const submit = (e) => {
    e.preventDefault();
    setDone(false);
    create.mutate(
      {
        patientId: Number(form.patientId),
        doctorId: myDoctor.id,
        date: form.date,
        time: form.time.length === 5 ? `${form.time}:00` : form.time,
        status: form.status,
        meetingLink: form.meetingLink.trim(),
      },
      {
        onSuccess: () => {
          setForm(EMPTY);
          setDone(true);
        },
      }
    );
  };

  const lookup = (e) => {
    e.preventDefault();
    setActiveId(lookupId ? Number(lookupId) : null);
  };

  if (patients.isLoading || doctors.isLoading) return <LoadingSpinner label="Loading..." />;

  const canSubmit =
    myDoctor && form.patientId && form.date && form.time && form.meetingLink.trim();

  const c = detail.data;

  return (
    <section>
      <div className="page-head">
        <h2>Online consultations</h2>
        <p>Schedule an online consultation and share its meeting link.</p>
      </div>

      {!myDoctor && (
        <ErrorBanner error={{ message: 'Your doctor profile could not be resolved.' }} />
      )}
      {done && <div className="form-note form-note--ok">Online consultation created.</div>}

      <form className="catalog-form" onSubmit={submit}>
        <h3 className="section-title" style={{ marginTop: 0 }}>
          New consultation
        </h3>
        <div className="form--grid">
          <label className="field">
            <span>Patient</span>
            <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
              <option value="">Select patient…</option>
              {patientList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Date</span>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </label>
          <label className="field">
            <span>Time</span>
            <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
          </label>
          <label className="field" style={{ gridColumn: '1 / -1' }}>
            <span>Meeting link</span>
            <input
              type="url"
              placeholder="https://meet.example.com/abc-123"
              value={form.meetingLink}
              onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
              required
            />
          </label>
        </div>
        {create.isError && <ErrorBanner error={create.error} />}
        <div className="catalog-form__actions">
          <button type="submit" className="btn btn--primary btn--sm" disabled={create.isPending || !canSubmit}>
            {create.isPending ? 'Creating…' : 'Create consultation'}
          </button>
        </div>
      </form>

      <div className="card" style={{ marginTop: 18 }}>
        <h3 className="section-title" style={{ marginTop: 0 }}>
          Look up a consultation
        </h3>
        <form className="form form--grid" onSubmit={lookup}>
          <label className="field">
            <span>Consultation ID</span>
            <input
              type="number"
              min="1"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="e.g. 5"
            />
          </label>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn--ghost btn--sm" disabled={!lookupId}>
              Look up
            </button>
          </div>
        </form>

        {detail.isFetching && <LoadingSpinner label="Loading…" />}
        {detail.isError && <ErrorBanner error={detail.error} />}
        {c && (
          <div style={{ marginTop: 8 }}>
            <p>
              <strong>#{c.id}</strong> · <Badge status={c.status} />
            </p>
            <p className="muted">
              {c.date} at {fmtTime(c.time)} · patient #{c.patientId} · doctor #{c.doctorId}
            </p>
            <p>
              Link:{' '}
              <a href={c.meetingLink} target="_blank" rel="noreferrer">
                {c.meetingLink}
              </a>
            </p>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={del.isPending}
              onClick={() => {
                if (window.confirm(`Delete consultation #${c.id}?`)) {
                  del.mutate(c.id, { onSuccess: () => setActiveId(null) });
                }
              }}
            >
              Delete
            </button>
            {del.isError && <ErrorBanner error={del.error} />}
          </div>
        )}
      </div>
    </section>
  );
}
