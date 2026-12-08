import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';
import './InfiniteScroll.css';

/** Auto-loads the next batch when the sentinel nears the viewport; button fallback. */
export function InfiniteScroll({ hasMore, onLoadMore, batchSize, remaining, resetKey }) {
  const sentinelRef = useInfiniteScroll({ onLoadMore, enabled: hasMore, resetKey });
  const next = Math.min(batchSize, remaining);

  if (!hasMore) return null;

  return (
    <div className="infinite-scroll">
      <div ref={sentinelRef} className="infinite-scroll__sentinel" aria-hidden="true" />
      <button type="button" className="infinite-scroll__btn" onClick={onLoadMore}>
        Show {next} more
      </button>
    </div>
  );
}
