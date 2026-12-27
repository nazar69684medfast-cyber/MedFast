import { useState } from 'react';
import { useDoctors } from '../../hooks/useDoctors';
import { useSpecializations } from '../../hooks/useCatalog';
import { useClinics } from '../../hooks/useClinics';
import {
  useRegisterDoctor,
  useUpdateDoctor,
  useDeleteDoctor,
} from '../../hooks/useDoctorAdmin';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';

const EMPTY_CREATE = {
  firstName: '',
  lastName: '',
  birthDate: '',
  email: '',
  phoneNumber: '',
  licenseNumber: '',
  specializationIds: [],
};

function ChipSelect({ label, options, selected, onToggle, emptyText }) {
  return (
    <div className="catalog-form__specs">
      <span className="catalog-form__label">{label}</span>
      <div className="chip-select">
        {options.map((o) => (
          <label key={o.id} className={`chip${selected.includes(o.id) ? ' chip--on' : ''}`}>
            <input type="checkbox" checked={selected.includes(o.id)} onChange={() => onToggle(o.id)} />
            {o.name}
          </label>
        ))}
        {options.length === 0 && <span className="muted">{emptyText}</span>}
      </div>
    </div>
  );
}

export default function AdminDoctorsPage() {
  const doctors = useDoctors();
  const specs = useSpecializations();
  const clinics = useClinics();

  const registerM = useRegisterDoctor();
  const updateM = useUpdateDoctor();
  const deleteM = useDeleteDoctor();

  const [mode, setMode] = useState(null); // 'create' | 'edit' | null
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_CREATE);

  const items = doctors.data || [];
  const specList = specs.data || [];
  const clinicList = clinics.data || [];
  const saving = registerM.isPending || updateM.isPending;
  const saveError = registerM.error || updateM.error;

  const openCreate = () => {
    registerM.reset();
    updateM.reset();
    setForm(EMPTY_CREATE);
    setEditId(null);
    setMode('create');
  };

  const openEdit = (d) => {
    registerM.reset();
    updateM.reset();
    setForm({
      firstName: d.firstName || '',
      lastName: d.lastName || '',
      bio: d.bio || '',
      phoneNumber: d.phoneNumber || '',
      licenseNumber: d.licenseNumber || '',
      specializationIds: (d.specializations || []).map((s) => s.id),
      clinicIds: (d.clinics || []).map((c) => c.id),
    });
    setEditId(d.id);
    setMode('edit');
  };

  const close = () => {
    setMode(null);
    setEditId(null);
  };

  const toggle = (field, id) =>
    setForm((f) => ({
      ...f,
      [field]: f[field].includes(id) ? f[field].filter((x) => x !== id) : [...f[field], id],
    }));

  const submit = (e) => {
    e.preventDefault();
    if (mode === 'create') {
      registerM.mutate(
        {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          birthDate: form.birthDate,
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          licenseNumber: form.licenseNumber.trim(),
          specializationIds: form.specializationIds,
        },
        { onSuccess: close }
      );
    } else if (mode === 'edit') {
      updateM.mutate(
        {
          id: editId,
          payload: {
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            bio: form.bio.trim(),
            phoneNumber: form.phoneNumber.trim(),
            licenseNumber: form.licenseNumber.trim(),
            specializationIds: form.specializationIds,
            clinicIds: form.clinicIds,
          },
        },
        { onSuccess: close }
      );
    }
  };

  const canSubmit =
    mode === 'create'
      ? form.firstName && form.lastName && form.birthDate && form.email && form.phoneNumber && form.licenseNumber && form.specializationIds.length > 0
      : form.firstName && form.lastName && (form.bio || '').length >= 5 && form.phoneNumber && form.licenseNumber && form.specializationIds.length > 0 && (form.clinicIds || []).length > 0;

  if (doctors.isLoading) return <LoadingSpinner label="Loading doctors..." />;

  return (
    <section>
      <div className="page-head page-head--row">
        <div>
          <h2>Doctors</h2>
          <p>Add, edit and remove the clinic's doctors.</p>
        </div>
        <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
          Add doctor
        </button>
      </div>

      {doctors.isError && <ErrorBanner error={doctors.error} />}

      {mode && (
        <form className="catalog-form" onSubmit={submit}>
          <h3 className="section-title" style={{ marginTop: 0 }}>
            {mode === 'create' ? 'New doctor' : 'Edit doctor'}
          </h3>
          <div className="form--grid">
            <label className="field">
              <span>First name</span>
              <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            </label>
            <label className="field">
              <span>Last name</span>
              <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
            </label>
            {mode === 'create' ? (
              <>
                <label className="field">
                  <span>Date of birth</span>
                  <input type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} required />
                </label>
                <label className="field">
                  <span>Email</span>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </label>
              </>
            ) : (
              <label className="field" style={{ gridColumn: '1 / -1' }}>
                <span>Bio</span>
                <textarea rows={2} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} minLength={5} maxLength={255} required />
              </label>
            )}
            <label className="field">
              <span>Phone number</span>
              <input value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} required />
            </label>
            <label className="field">
              <span>License number</span>
              <input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} required />
            </label>
          </div>

          <ChipSelect
            label="Specializations (at least one)"
            options={specList}
            selected={form.specializationIds}
            onToggle={(id) => toggle('specializationIds', id)}
            emptyText="No specializations yet."
          />

          {mode === 'edit' && (
            <ChipSelect
              label="Clinics (at least one)"
              options={clinicList}
              selected={form.clinicIds || []}
              onToggle={(id) => toggle('clinicIds', id)}
              emptyText="No clinics yet."
            />
          )}

          {saveError && <ErrorBanner error={saveError} />}
          <div className="catalog-form__actions">
            <button type="submit" className="btn btn--primary btn--sm" disabled={saving || !canSubmit}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={close}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {deleteM.isError && <ErrorBanner error={deleteM.error} />}

      {items.length === 0 ? (
        <EmptyState message="No doctors yet." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>License</th>
                <th>Specializations</th>
                <th>Clinics</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.id}>
                  <td>
                    {d.firstName} {d.lastName}
                  </td>
                  <td>{d.email}</td>
                  <td>{d.licenseNumber}</td>
                  <td>{(d.specializations || []).map((s) => s.name).join(', ')}</td>
                  <td>{(d.clinics || []).map((c) => c.name).join(', ')}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => openEdit(d)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        disabled={deleteM.isPending}
                        onClick={() => {
                          if (window.confirm(`Delete Dr. ${d.firstName} ${d.lastName}?`)) deleteM.mutate(d.id);
                        }}
                      >
                        Delete
                      </button>
                    </div>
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
