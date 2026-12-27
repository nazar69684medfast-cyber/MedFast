import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReferrals, useBookAppointment } from '../../hooks/useReferrals';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';
import { prettify } from '../../lib/ui';

function tomorrowIso() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function BookingPage() {
  const { data: referrals, isLoading, isError, error } = useReferrals();
  const book = useBookAppointment();
  const navigate = useNavigate();

  const minDate = useMemo(tomorrowIso, []);
  const [selected, setSelected] = useState(null);
  const [date, setDate] = useState(minDate);
  const [time, setTime] = useState('10:00');
  const [formError, setFormError] = useState(null);

  if (isLoading) return <LoadingSpinner label="Loading referrals..." />;
  if (isError) return <ErrorBanner error={error} />;

  const list = referrals || [];

  const startBooking = (referral) => {
    setSelected(referral);
    setDate(minDate);
    setTime('10:00');
    setFormError(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      await book.mutateAsync({ referralId: selected.id, date, time });
      navigate('/patient/appointments');
    } catch (err) {
      setFormError(err);
    }
  };

  return (
    <section>
      <div className="page-head">
        <h2>Book an appointment</h2>
        <p>Choose one of your referrals and pick a date and time.</p>
      </div>

      {selected && (
        <form className="card booking-form" onSubmit={submit}>
          <h3 className="section-title">
            {selected.serviceName || 'Appointment'}{' '}
            <Badge status={selected.appointmentType} dot={false}>
              {prettify(selected.appointmentType)}
            </Badge>
          </h3>
          <p className="muted">with {selected.doctorName}</p>

          <ErrorBanner error={formError} />

          <div className="booking-form__row">
            <label className="field">
              <span>Date</span>
              <input
                type="date"
                min={minDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Time</span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="booking-form__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setSelected(null)}
              disabled={book.isPending}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={book.isPending}>
              {book.isPending ? 'Booking…' : 'Confirm booking'}
            </button>
          </div>
        </form>
      )}

      {list.length === 0 ? (
        <EmptyState message="You have no active referrals. A doctor needs to issue one before you can book." />
      ) : (
        <>
          <h3 className="section-title">Your referrals</h3>
          <div className="card-grid">
            {list.map((r) => (
              <article
                key={r.id}
                className={`tile${selected && selected.id === r.id ? ' tile--active' : ''}`}
              >
                <div className="tile__row" style={{ justifyContent: 'space-between' }}>
                  <h3>{r.serviceName || 'Service'}</h3>
                  <Badge status={r.appointmentType} dot={false}>
                    {prettify(r.appointmentType)}
                  </Badge>
                </div>
                <p className="muted">with {r.doctorName}</p>
                <p className="muted" style={{ fontSize: '0.85rem' }}>
                  Valid until {r.expiresAt}
                </p>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => startBooking(r)}
                >
                  Book
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
