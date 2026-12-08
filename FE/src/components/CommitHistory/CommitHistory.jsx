import { useMemo } from 'react';
import {
  Activity,
  ArrowUpRight,
  ChevronDown,
  GitCommitHorizontal,
  Loader2,
} from 'lucide-react';
import { ErrorState } from '../ErrorState/ErrorState';
import { formatExactDate, formatUpdatedDate } from '../../utils/formatters';
import './CommitHistory.css';

export function CommitHistory({
  commits = [],
  hasMore = false,
  loading = false,
  loadingMore = false,
  error = null,
  onLoadMore,
  onRetry,
}) {
  // Derive compact activity cadence directly from fetched commits
  const activitySummary = useMemo(() => {
    if (commits.length === 0) return null;
    const uniqueDays = new Set();
    const authors = new Set();

    for (const commit of commits) {
      if (commit.date) {
        uniqueDays.add(commit.date.slice(0, 10));
      }
      if (commit.authorName) {
        authors.add(commit.authorName);
      }
    }

    return {
      latestDate: commits[0]?.date || null,
      oldestLoadedDate: commits[commits.length - 1]?.date || null,
      activeDays: uniqueDays.size,
      uniqueAuthors: authors.size,
    };
  }, [commits]);

  return (
    <section className="detail-panel" aria-labelledby="commits-heading">
      <header className="detail-panel__header">
        <div className="detail-panel__title-group">
          <GitCommitHorizontal
            size={16}
            className="detail-panel__icon"
            aria-hidden="true"
          />
          <h2 id="commits-heading" className="detail-panel__title">
            Commit &amp; Push Activity
          </h2>
        </div>

        {commits.length > 0 && (
          <span className="detail-panel__count">
            {commits.length} loaded
          </span>
        )}
      </header>

      <div className="detail-panel__body">
        {activitySummary && (
          <div className="commit-activity-bar">
            <div className="commit-activity-bar__stats">
              <span className="commit-activity-bar__pill">
                <Activity size={13} aria-hidden="true" />
                <span>
                  Latest commit:{' '}
                  <strong>{formatUpdatedDate(activitySummary.latestDate)}</strong>
                </span>
              </span>
              <span className="commit-activity-bar__pill">
                <span>
                  Active dates in batch:{' '}
                  <strong>{activitySummary.activeDays}</strong>
                </span>
              </span>
              <span className="commit-activity-bar__pill">
                <span>
                  Authors: <strong>{activitySummary.uniqueAuthors}</strong>
                </span>
              </span>
            </div>
            <p className="commit-activity-bar__note">
              Derived from GitHub&apos;s public commits endpoint for the default
              branch (commit history does not represent a complete historical
              push-event log).
            </p>
          </div>
        )}

        {loading && (
          <div className="commit-skeleton" aria-label="Loading commits">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="commit-skeleton__row" />
            ))}
          </div>
        )}

        {!loading && error && commits.length === 0 && (
          <ErrorState error={error} onRetry={onRetry} compact />
        )}

        {!loading && !error && commits.length === 0 && (
          <div className="detail-empty">
            <GitCommitHorizontal size={18} aria-hidden="true" />
            <div>
              <p className="detail-empty__title">No commits found</p>
              <p className="detail-empty__desc">
                This repository does not have any visible commits yet.
              </p>
            </div>
          </div>
        )}

        {commits.length > 0 && (
          <ol className="commit-list">
            {commits.map((commit) => (
              <li key={commit.sha} className="commit-row">
                <div className="commit-row__main">
                  <p className="commit-row__message">{commit.headline}</p>
                  <div className="commit-row__meta">
                    <span className="commit-row__author">
                      {commit.authorAvatarUrl && (
                        <img
                          src={commit.authorAvatarUrl}
                          alt=""
                          width="16"
                          height="16"
                          className="commit-row__avatar"
                          loading="lazy"
                        />
                      )}
                      <span>{commit.authorName}</span>
                    </span>
                    <span className="commit-row__sep" aria-hidden="true">
                      /
                    </span>
                    <time
                      dateTime={commit.date || undefined}
                      title={formatExactDate(commit.date)}
                    >
                      {formatUpdatedDate(commit.date)}
                    </time>
                  </div>
                </div>

                <a
                  href={commit.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="commit-row__sha"
                  aria-label={`Inspect commit ${commit.shortSha} on GitHub`}
                >
                  <span>{commit.shortSha}</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        )}

        {error && commits.length > 0 && (
          <ErrorState error={error} onRetry={onRetry} compact />
        )}

        {hasMore && !loading && (
          <div className="commit-list__more">
            <button
              type="button"
              className="commit-list__more-btn"
              onClick={onLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <>
                  <Loader2
                    size={14}
                    className="commit-list__spinner"
                    aria-hidden="true"
                  />
                  <span>Loading commits…</span>
                </>
              ) : (
                <>
                  <span>Load more commits</span>
                  <ChevronDown size={14} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
