// Shows an error, with a Retry button if retrying makes sense
export default function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="error" role="alert">
      <p>{message}</p>
      {onRetry && <button type="button" onClick={onRetry}>Retry</button>}
    </div>
  );
}