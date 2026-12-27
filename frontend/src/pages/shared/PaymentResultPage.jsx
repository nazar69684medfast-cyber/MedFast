import { Link } from 'react-router-dom';

// Landing page Stripe redirects back to after checkout (success or cancel).
export default function PaymentResultPage({ status = 'success' }) {
  const ok = status === 'success';
  return (
    <section>
      <div className={`pay-result pay-result--${ok ? 'ok' : 'cancel'}`}>
        <div className="pay-result__icon" aria-hidden="true">
          {ok ? '✓' : '✕'}
        </div>
        <h2>{ok ? 'Payment successful' : 'Payment cancelled'}</h2>
        <p>
          {ok
            ? 'Thank you! Your payment went through. A receipt is recorded in the system.'
            : 'Your payment was cancelled. No charge was made.'}
        </p>
        <div className="pay-result__actions">
          <Link className="btn btn--primary" to="/patient/services">
            Back to services
          </Link>
          <Link className="btn btn--ghost" to="/patient">
            Dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}
