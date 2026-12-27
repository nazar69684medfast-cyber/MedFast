import { useState } from 'react';
import { useClinicFeedback, useCreateClinicFeedback } from '../hooks/useFeedback';
import LoadingSpinner from './LoadingSpinner';
import ErrorBanner from './ErrorBanner';
import Stars from './Stars';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString();
}

export default function ClinicReviews({ clinicId }) {
  const { data, isLoading, isError, error } = useClinicFeedback(clinicId);
  const create = useCreateClinicFeedback(clinicId);

  const [rating, setRating] = useState(5);
  const [summary, setSummary] = useState('');

  const avg = (data && data.avgRating) || 0;
  const reviews = (data && data.history && data.history.content) || [];

  const submit = (e) => {
    e.preventDefault();
    create.mutate(
      { clinicId: Number(clinicId), rating: Number(rating), summary: summary.trim() },
      { onSuccess: () => setSummary('') }
    );
  };

  return (
    <div className="card" style={{ marginTop: 18 }}>
      <div className="reviews__head">
        <h3 className="section-title" style={{ margin: 0 }}>
          Reviews
        </h3>
        <span className="reviews__avg">
          <Stars value={avg} />
          <span className="muted">{reviews.length > 0 ? avg.toFixed(1) : 'No ratings yet'}</span>
        </span>
      </div>

      <form className="review-form" onSubmit={submit}>
        <div className="review-form__row">
          <label>
            Rating
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} ★
                </option>
              ))}
            </select>
          </label>
        </div>
        <textarea
          rows={3}
          placeholder="Share your experience (min 5 characters)…"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          maxLength={500}
        />
        {create.isError && <ErrorBanner error={create.error} />}
        <button
          type="submit"
          className="btn btn--primary btn--sm"
          disabled={create.isPending || summary.trim().length < 5}
        >
          {create.isPending ? 'Submitting…' : 'Submit review'}
        </button>
      </form>

      {isLoading && <LoadingSpinner label="Loading reviews..." />}
      {isError && <ErrorBanner error={error} />}
      {!isLoading && !isError && reviews.length === 0 && (
        <p className="muted">Be the first to review this clinic.</p>
      )}

      <ul className="review-list">
        {reviews.map((r, i) => (
          <li key={`${r.patientId}-${r.createdAt}-${i}`} className="review">
            <div className="review__head">
              <Stars value={r.rating} />
              <span className="review__when">{formatDate(r.createdAt)}</span>
            </div>
            <p className="review__text">{r.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
