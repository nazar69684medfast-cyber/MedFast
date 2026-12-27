import { useState } from 'react';
import { usePatients } from '../../hooks/usePatients';
import { useClinics } from '../../hooks/useClinics';
import { useLabTests, useCreateLabOrder } from '../../hooks/useLabs';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';

const EMPTY = { patientId: '', clinicId: '', date: '', time: '', labTestIds: [] };

export default function OrderLabsPage() {
  const patients = usePatients();
  const clinics = useClinics();
  const labTests = useLabTests();
  const create = useCreateLabOrder();

  const [form, setForm] = useState(EMPTY);
  const [done, setDone] = useState(false);

  const patientList = patients.data || [];
  const clinicList = clinics.data || [];
  const testList = labTests.data || [];

  const toggleTest = (id) =>
    setForm((f) => ({
      ...f,
      labTestIds: f.labTestIds.includes(id)
        ? f.labTestIds.filter((x) => x !== id)
        : [...f.labTestIds, id],
    }));

  const submit = (e) => {
    e.preventDefault();
    setDone(false);
    create.mutate(
      {
        patientId: Number(form.patientId),
        clinicId: Number(form.clinicId),
        date: form.date,
        // Backend expects HH:mm:ss.
        time: form.time.length === 5 ? `${form.time}:00` : form.time,
        labTestIds: form.labTestIds,
      },
      {
        onSuccess: () => {
          setForm(EMPTY);
          setDone(true);
        },
      }
    );
  };

  if (patients.isLoading || clinics.isLoading || labTests.isLoading) {
    return <LoadingSpinner label="Loading..." />;
  }

  const canSubmit =
    form.patientId && form.clinicId && form.date && form.time && form.labTestIds.length > 0;

  const total = testList
    .filter((t) => form.labTestIds.includes(t.id))
    .reduce((sum, t) => sum + Number(t.price || 0), 0);

  return (
    <section>
      <div className="page-head">
        <h2>Order labs</h2>
        <p>Order lab tests for a patient at a clinic.</p>
      </div>

      {done && <div className="form-note form-note--ok">Lab order created.</div>}

      <form className="catalog-form" onSubmit={submit}>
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
            <span>Clinic</span>
            <select value={form.clinicId} onChange={(e) => setForm({ ...form, clinicId: e.target.value })} required>
              <option value="">Select clinic…</option>
              {clinicList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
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
        </div>

        <div className="catalog-form__specs">
          <span className="catalog-form__label">Lab tests (at least one)</span>
          <div className="chip-select">
            {testList.map((t) => (
              <label key={t.id} className={`chip${form.labTestIds.includes(t.id) ? ' chip--on' : ''}`}>
                <input type="checkbox" checked={form.labTestIds.includes(t.id)} onChange={() => toggleTest(t.id)} />
                {t.name}
                {t.price != null ? ` ($${t.price})` : ''}
              </label>
            ))}
            {testList.length === 0 && <span className="muted">No lab tests available.</span>}
          </div>
          {form.labTestIds.length > 0 && (
            <p className="muted" style={{ marginTop: 8 }}>
              {form.labTestIds.length} selected · total ${total}
            </p>
          )}
        </div>

        {create.isError && <ErrorBanner error={create.error} />}
        <div className="catalog-form__actions">
          <button type="submit" className="btn btn--primary btn--sm" disabled={create.isPending || !canSubmit}>
            {create.isPending ? 'Creating…' : 'Create lab order'}
          </button>
        </div>
      </form>
    </section>
  );
}
