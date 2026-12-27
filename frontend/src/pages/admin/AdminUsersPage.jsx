import { useState } from 'react';
import { useUsers, useUpdateUser } from '../../hooks/useAdmin';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';
import { prettify } from '../../lib/ui';

const STATUSES = ['ACTIVE', 'UNVERIFIED', 'BLOCKED'];

export default function AdminUsersPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, error, isFetching } = useUsers(page);
  const update = useUpdateUser();

  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(null);

  if (isLoading) return <LoadingSpinner label="Loading users..." />;
  if (isError) return <ErrorBanner error={error} />;

  const items = (data && data.content) || [];
  const totalPages = (data && data.totalPages) || 1;

  const startEdit = (u) => {
    update.reset();
    setEditId(u.id);
    setForm({
      email: u.email || '',
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      birthDate: u.birthDate || '',
      status: u.status || 'ACTIVE',
      password: '',
    });
  };

  const save = (e) => {
    e.preventDefault();
    // Omit password unless the admin typed a new one.
    const payload = {
      email: form.email.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      birthDate: form.birthDate,
      status: form.status,
    };
    if (form.password) payload.password = form.password;
    update.mutate({ id: editId, payload }, { onSuccess: () => setEditId(null) });
  };

  return (
    <section>
      <div className="page-head">
        <h2>Users</h2>
        <p>Everyone registered on the platform.</p>
      </div>

      {editId && form && (
        <form className="catalog-form" onSubmit={save}>
          <h3 className="section-title" style={{ marginTop: 0 }}>
            Edit user #{editId}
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
            <label className="field">
              <span>Email</span>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </label>
            <label className="field">
              <span>Date of birth</span>
              <input type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} required />
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {prettify(s)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>New password (optional)</span>
              <input
                type="password"
                value={form.password}
                minLength={8}
                placeholder="Leave blank to keep"
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </label>
          </div>
          {update.isError && <ErrorBanner error={update.error} />}
          <div className="catalog-form__actions">
            <button type="submit" className="btn btn--primary btn--sm" disabled={update.isPending}>
              {update.isPending ? 'Saving…' : 'Save'}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditId(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <EmptyState message="No users found." />
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id}>
                    <td>{[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}</td>
                    <td>{u.email}</td>
                    <td style={{ textTransform: 'capitalize' }}>{prettify(u.role)}</td>
                    <td>
                      <Badge status={u.status} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => startEdit(u)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pager">
              <button
                type="button"
                className="btn btn--ghost"
                disabled={page === 0 || isFetching}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </button>
              <span className="pager__info">
                Page {page + 1} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn--ghost"
                disabled={page + 1 >= totalPages || isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
