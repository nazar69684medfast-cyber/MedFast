import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getServices } from '../../api/services';
import { useCreateCheckout } from '../../hooks/usePayment';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';

export default function ServicesPage() {
  const services = useQuery({ queryKey: ['services'], queryFn: getServices });
  const checkout = useCreateCheckout();
  const [payingId, setPayingId] = useState(null);

  const pay = (serviceId) => {
    setPayingId(serviceId);
    checkout.mutate(
      { serviceId, currency: 'usd' },
      {
        onSuccess: (url) => {
          // Redirect to Stripe's hosted checkout page.
          if (typeof url === 'string' && url) window.location.href = url;
          else setPayingId(null);
        },
        onError: () => setPayingId(null),
      }
    );
  };

  if (services.isLoading) return <LoadingSpinner label="Loading services..." />;

  const items = services.data || [];

  return (
    <section>
      <div className="page-head">
        <h2>Services</h2>
        <p>Pay for a clinic service securely via Stripe.</p>
      </div>

      {services.isError && <ErrorBanner error={services.error} />}
      {checkout.isError && <ErrorBanner error={checkout.error} />}

      {items.length === 0 ? (
        <EmptyState message="No services available yet." />
      ) : (
        <div className="card-grid">
          {items.map((s) => (
            <article key={s.id} className="service-card">
              <div className="service-card__body">
                <h3>{s.name}</h3>
                <p className="service-card__desc">{s.description}</p>
                <div className="service-card__meta">
                  <span className="service-card__price">${s.price}</span>
                  <span className="muted">{s.duration} min</span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn--primary"
                disabled={checkout.isPending && payingId === s.id}
                onClick={() => pay(s.id)}
              >
                {checkout.isPending && payingId === s.id ? 'Redirecting…' : 'Pay'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
