import { useEffect, useState } from 'react';
import { useClinics } from '../../hooks/useClinics';
import ClinicReviews from '../../components/ClinicReviews';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';

export default function ClinicReviewsPage() {
  const { data: clinics, isLoading, isError, error } = useClinics();
  const [selectedId, setSelectedId] = useState(null);

  const items = clinics || [];

  // Default to the first clinic once loaded.
  useEffect(() => {
    if (selectedId == null && items.length > 0) setSelectedId(items[0].id);
  }, [items, selectedId]);

  if (isLoading) return <LoadingSpinner label="Loading clinics..." />;
  if (isError) return <ErrorBanner error={error} />;

  const selected = items.find((c) => c.id === selectedId) || items[0] || null;

  return (
    <section>
      <div className="page-head">
        <h2>Clinic reviews</h2>
        <p>Rate your clinic and read what other patients say.</p>
      </div>

      {items.length === 0 ? (
        <EmptyState message="No clinics available yet." />
      ) : (
        <>
          {items.length > 1 && (
            <label className="field" style={{ maxWidth: 360 }}>
              <span>Clinic</span>
              <select
                value={selected ? selected.id : ''}
                onChange={(e) => setSelectedId(Number(e.target.value))}
              >
                {items.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {selected && (
            <div className="card">
              <h3 className="section-title" style={{ marginTop: 0 }}>
                {selected.name}
              </h3>
              {selected.description && <p className="muted">{selected.description}</p>}
              {selected.address && (
                <p className="muted">
                  {[
                    selected.address.street,
                    selected.address.city,
                    selected.address.zipCode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}
            </div>
          )}

          {selected && <ClinicReviews clinicId={selected.id} />}
        </>
      )}
    </section>
  );
}
