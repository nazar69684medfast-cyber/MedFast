import { useState } from 'react';
import {
  useServices,
  useSpecializations,
  useCreateService,
  useUpdateService,
  useDeleteService,
} from '../../hooks/useCatalog';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';

const EMPTY = { name: '', description: '', price: '', duration: '', specializationsIds: [] };

export default function AdminServicesPage() {
  const services = useServices();
  const specs = useSpecializations();
  const createM = useCreateService();
  const updateM = useUpdateService();
  const deleteM = useDeleteService();

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [open, setOpen] = useState(false);

  const specList = specs.data || [];
  const items = services.data || [];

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
      price: s.price,
      duration: s.duration,
      specializationsIds: (s.specializations || []).map((x) => x.id),
    });
    setOpen(true);
  };
  const toggleSpec = (id) =>
    setForm((f) => ({
      ...f,
      specializationsIds: f.specializationsIds.includes(id)
        ? f.specializationsIds.filter((x) => x !== id)
        : [...f.specializationsIds, id],
    }));

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      duration: Number(form.duration),
      specializationsIds: form.specializationsIds,
    };
    const onDone = () => setOpen(false);
    if (editingId) updateM.mutate({ id: editingId, payload }, { onSuccess: onDone });
    else createM.mutate(payload, { onSuccess: onDone });
  };

  if (services.isLoading) return <LoadingSpinner label="Loading services..." />;

  const saving = createM.isPending || updateM.isPending;
  const saveError = createM.error || updateM.error;

  return (
    <section>
      <div className="page-head page-head--row">
        <div>
          <h2>Services</h2>
          <p>Services patients can be referred for.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={startAdd}>
          Add service
        </button>
      </div>

      {services.isError && <ErrorBanner error={services.error} />}

      {open && (
        <form className="catalog-form" onSubmit={submit}>
          <h3>{editingId ? 'Edit service' : 'New service'}</h3>
          <div className="catalog-form__grid">
            <label>
              Name
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                minLength={5}
                required
              />
            </label>
            <label>
              Price
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </label>
            <label>
              Duration (min)
              <input
                type="number"
                min="1"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                required
              />
            </label>
          </div>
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
            <span className="catalog-form__label">Specializations (at least one)</span>
            <div className="chip-select">
              {specList.map((sp) => (
                <label
                  key={sp.id}
                  className={`chip${form.specializationsIds.includes(sp.id) ? ' chip--on' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={form.specializationsIds.includes(sp.id)}
                    onChange={() => toggleSpec(sp.id)}
                  />
                  {sp.name}
                </label>
              ))}
              {specList.length === 0 && <span className="muted">No specializations yet.</span>}
            </div>
          </div>
          {saveError && <ErrorBanner error={saveError} />}
          <div className="catalog-form__actions">
            <button
              type="submit"
              className="btn btn--primary btn--sm"
              disabled={saving || form.specializationsIds.length === 0}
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
        <EmptyState message="No services yet." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Specializations</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.price}</td>
                  <td>{s.duration} min</td>
                  <td>{(s.specializations || []).map((x) => x.name).join(', ')}</td>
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
