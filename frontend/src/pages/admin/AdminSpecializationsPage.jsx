import { useState } from 'react';
import {
  useServices,
  useSpecializations,
  useCreateSpecialization,
  useUpdateSpecialization,
  useDeleteSpecialization,
} from '../../hooks/useCatalog';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';

const EMPTY = { name: '', description: '', serviceIds: [] };

export default function AdminSpecializationsPage() {
  const specs = useSpecializations();
  const services = useServices();
  const createM = useCreateSpecialization();
  const updateM = useUpdateSpecialization();
  const deleteM = useDeleteSpecialization();

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [open, setOpen] = useState(false);

  const serviceList = services.data || [];
  const items = specs.data || [];

  const startAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setOpen(true);
  };
  const startEdit = (s) => {
    setEditingId(s.id);
    setForm({
      name: s.name,
      description: s.description,
      serviceIds: (s.services || []).map((x) => x.id),
    });
    setOpen(true);
  };
  const toggleService = (id) =>
    setForm((f) => ({
      ...f,
      serviceIds: f.serviceIds.includes(id)
        ? f.serviceIds.filter((x) => x !== id)
        : [...f.serviceIds, id],
    }));

  const submit = (e) => {
    e.preventDefault();
    const payload = { name: form.name, description: form.description, serviceIds: form.serviceIds };
    const onDone = () => setOpen(false);
    if (editingId) updateM.mutate({ id: editingId, payload }, { onSuccess: onDone });
    else createM.mutate(payload, { onSuccess: onDone });
  };

  if (specs.isLoading) return <LoadingSpinner label="Loading specializations..." />;

  const saving = createM.isPending || updateM.isPending;
  const saveError = createM.error || updateM.error;

  return (
    <section>
      <div className="page-head page-head--row">
        <div>
          <h2>Specializations</h2>
          <p>Medical specializations services belong to.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={startAdd}>
          Add specialization
        </button>
      </div>

      {specs.isError && <ErrorBanner error={specs.error} />}

      {open && (
        <form className="catalog-form" onSubmit={submit}>
          <h3>{editingId ? 'Edit specialization' : 'New specialization'}</h3>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              minLength={3}
              maxLength={50}
              required
            />
          </label>
          <label>
            Description
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              minLength={10}
              required
            />
          </label>
          <div className="catalog-form__specs">
            <span className="catalog-form__label">Services (at least one)</span>
            <div className="chip-select">
              {serviceList.map((sv) => (
                <label
                  key={sv.id}
                  className={`chip${form.serviceIds.includes(sv.id) ? ' chip--on' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={form.serviceIds.includes(sv.id)}
                    onChange={() => toggleService(sv.id)}
                  />
                  {sv.name}
                </label>
              ))}
              {serviceList.length === 0 && <span className="muted">No services yet.</span>}
            </div>
          </div>
          {saveError && <ErrorBanner error={saveError} />}
          <div className="catalog-form__actions">
            <button
              type="submit"
              className="btn btn--primary btn--sm"
              disabled={saving || form.serviceIds.length === 0}
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {deleteM.isError && <ErrorBanner error={deleteM.error} />}

      {items.length === 0 ? (
        <EmptyState message="No specializations yet." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Services</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.description}</td>
                  <td>{(s.services || []).map((x) => x.name).join(', ')}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => startEdit(s)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        disabled={deleteM.isPending}
                        onClick={() => deleteM.mutate(s.id)}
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
