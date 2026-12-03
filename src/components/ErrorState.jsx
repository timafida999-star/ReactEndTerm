const ErrorState = ({ title = 'Something went wrong', error, onRetry }) => (
  <div className="state-box state-error" role="alert">
    <h3>{title}</h3>
    <p>{error?.message || String(error || 'Unknown error')}</p>
    {onRetry && (
      <button type="button" className="button button-primary" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

export default ErrorState;
