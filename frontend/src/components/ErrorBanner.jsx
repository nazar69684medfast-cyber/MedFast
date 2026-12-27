// Renders a normalized API error (see api/client.js).
export default function ErrorBanner({ error }) {
  if (!error) return null;
  const message =
    (typeof error === 'string' && error) || error.message || 'Something went wrong';
  return (
    <div className="banner banner--error" role="alert">
      {message}
    </div>
  );
}
