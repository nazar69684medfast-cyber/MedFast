// Renders a 0-5 star rating. Rounds to the nearest whole star.
export default function Stars({ value = 0, className = '' }) {
  const rounded = Math.round(Number(value) || 0);
  return (
    <span className={`stars ${className}`} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rounded ? 'stars__on' : 'stars__off'}>
          ★
        </span>
      ))}
    </span>
  );
}
