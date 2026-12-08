import { ArrowUpRight, GitBranch, Shield } from 'lucide-react';
import { ErrorState } from '../ErrorState/ErrorState';
import './BranchList.css';

export function BranchList({
  branches = [],
  defaultBranch = 'main',
  loading = false,
  error = null,
  onRetry,
}) {
  return (
    <section className="detail-panel" aria-labelledby="branches-heading">
      <header className="detail-panel__header">
        <div className="detail-panel__title-group">
          <GitBranch
            size={16}
            className="detail-panel__icon"
            aria-hidden="true"
          />
          <h2 id="branches-heading" className="detail-panel__title">
            Branches
          </h2>
        </div>

        {!loading && branches.length > 0 && (
          <span className="detail-panel__count">
            {branches.length} {branches.length === 1 ? 'branch' : 'branches'}
          </span>
        )}
      </header>

      <div className="detail-panel__body">
        {loading && (
          <div className="branch-skeleton" aria-label="Loading branches">
            <div className="branch-skeleton__row" />
            <div className="branch-skeleton__row" />
          </div>
        )}

        {!loading && error && (
          <ErrorState error={error} onRetry={onRetry} compact />
        )}

        {!loading && !error && branches.length === 0 && (
          <div className="detail-empty">
            <GitBranch size={18} aria-hidden="true" />
            <div>
              <p className="detail-empty__title">No branches found</p>
              <p className="detail-empty__desc">
                No active branches were returned for this repository.
              </p>
            </div>
          </div>
        )}

        {!loading && !error && branches.length > 0 && (
          <ul className="branch-list">
            {branches.map((branch) => {
              const isDefault = branch.name === defaultBranch;
              return (
                <li key={branch.name} className="branch-row">
                  <div className="branch-row__left">
                    <span className="branch-row__name">{branch.name}</span>
                    {isDefault && (
                      <span className="branch-row__badge branch-row__badge--default">
                        Default
                      </span>
                    )}
                    {branch.isProtected && (
                      <span className="branch-row__badge">
                        <Shield size={11} aria-hidden="true" />
                        <span>Protected</span>
                      </span>
                    )}
                  </div>

                  <div className="branch-row__right">
                    <span className="branch-row__sha" title={branch.sha}>
                      {branch.shortSha}
                    </span>
                    <a
                      href={branch.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="branch-row__link"
                      aria-label={`Open branch ${branch.name} on GitHub`}
                    >
                      <span>View</span>
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
