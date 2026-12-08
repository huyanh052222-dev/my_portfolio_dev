import './ErrorState.css';

/** Error panel. `notice` variant: cached repos are shown below it. */
export function ErrorState({ error, onRetry, compact = false }) {
  if (!error) return null;

  const title = error.isRateLimit
    ? 'GitHub rate limit reached'
    : 'Could not load repositories';

  return (
    <div className={`error-state${compact ? ' error-state--compact' : ''}`} role="alert">
      <div className="error-state__content">
        <h3 className="error-state__title">{title}</h3>
        <p className="error-state__message">{error.message}</p>
        {compact && error.savedAt && (
          <p className="error-state__message">
            Showing the last saved list from{' '}
            {new Date(error.savedAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
            .
          </p>
        )}
      </div>
      {onRetry && (
        <button type="button" className="error-state__retry" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
