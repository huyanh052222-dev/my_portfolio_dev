import './LoadingState.css';

/** Flat skeleton rows matching the numbered ruled repository list (no shimmer). */
export function LoadingState({ count = 6 }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading repositories…</span>
      <ol className="skeleton-list" aria-hidden="true">
        {Array.from({ length: count }).map((_, i) => (
          <li key={i} className="skeleton-row">
            <span className="skeleton-line skeleton-line--index" />
            <div className="skeleton-row__main">
              <span className="skeleton-line skeleton-line--title" />
              <span className="skeleton-line skeleton-line--desc" />
            </div>
            <span className="skeleton-line skeleton-line--meta" />
          </li>
        ))}
      </ol>
    </div>
  );
}
