import {
  AlertCircle,
  ArrowUpRight,
  Code2,
  Eye,
  GitFork,
  Github,
  Star,
  Users,
} from 'lucide-react';
import {
  formatExactDate,
  formatNumber,
  formatRepoSize,
  getLanguageColor,
} from '../../utils/formatters';
import './ProjectSidebar.css';

export function ProjectSidebar({
  repository,
  languages = [],
  contributors = [],
  metaLoading = false,
}) {
  if (!repository) return null;

  const techTags = Array.from(
    new Set([
      ...(repository.topics || []),
      ...(repository.extraTags || []),
    ])
  );

  return (
    <aside className="project-sidebar" aria-label="Repository metadata and technologies">
      {/* Repository links */}
      <div className="sidebar-box">
        <div className="sidebar-box__actions">
          <a
            href={repository.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sidebar-btn sidebar-btn--primary"
          >
            <Github size={15} aria-hidden="true" />
            <span>View on GitHub</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>

          {repository.homepage && (
            <a
              href={repository.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="sidebar-btn sidebar-btn--secondary"
            >
              <span>Open live demo</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Statistics block */}
      <div className="sidebar-box">
        <h3 className="sidebar-box__heading">Repository statistics</h3>
        <div className="sidebar-stats">
          <div className="sidebar-stat">
            <Star size={14} aria-hidden="true" />
            <span className="sidebar-stat__value">
              {formatNumber(repository.stars)}
            </span>
            <span className="sidebar-stat__label">Stars</span>
          </div>

          <div className="sidebar-stat">
            <GitFork size={14} aria-hidden="true" />
            <span className="sidebar-stat__value">
              {formatNumber(repository.forks)}
            </span>
            <span className="sidebar-stat__label">Forks</span>
          </div>

          <div className="sidebar-stat">
            <AlertCircle size={14} aria-hidden="true" />
            <span className="sidebar-stat__value">
              {formatNumber(repository.openIssues)}
            </span>
            <span className="sidebar-stat__label">Issues</span>
          </div>

          <div className="sidebar-stat">
            <Eye size={14} aria-hidden="true" />
            <span className="sidebar-stat__value">
              {formatNumber(repository.watchers)}
            </span>
            <span className="sidebar-stat__label">Watchers</span>
          </div>
        </div>
      </div>

      {/* Technologies & Languages section */}
      <div className="sidebar-box">
        <div className="sidebar-box__head-row">
          <h3 className="sidebar-box__heading">Technologies &amp; languages</h3>
          <Code2 size={14} className="sidebar-box__icon" aria-hidden="true" />
        </div>

        <div className="sidebar-primary-lang">
          <span className="sidebar-primary-lang__label">Primary language</span>
          {repository.language ? (
            <span className="sidebar-primary-lang__val">
              <span
                className="sidebar-lang-dot"
                style={{
                  backgroundColor: getLanguageColor(repository.language),
                }}
                aria-hidden="true"
              />
              <span>{repository.language}</span>
            </span>
          ) : (
            <span className="sidebar-primary-lang__muted">Not specified</span>
          )}
        </div>

        {metaLoading ? (
          <div className="sidebar-lang-skeleton" aria-label="Loading languages" />
        ) : languages.length > 0 ? (
          <div className="sidebar-lang-dist">
            <div
              className="sidebar-lang-bar"
              role="img"
              aria-label={`Language breakdown: ${languages
                .map((l) => `${l.language} ${l.percentage}%`)
                .join(', ')}`}
            >
              {languages.map((item) => (
                <span
                  key={item.language}
                  className="sidebar-lang-bar__seg"
                  style={{
                    width: `${Math.max(item.percentage, 3)}%`,
                    backgroundColor: getLanguageColor(item.language),
                  }}
                  title={`${item.language}: ${item.percentage}%`}
                />
              ))}
            </div>

            <ul className="sidebar-lang-list">
              {languages.map((item) => (
                <li key={item.language} className="sidebar-lang-item">
                  <span className="sidebar-lang-item__name">
                    <span
                      className="sidebar-lang-dot"
                      style={{
                        backgroundColor: getLanguageColor(item.language),
                      }}
                      aria-hidden="true"
                    />
                    <span>{item.language}</span>
                  </span>
                  <span className="sidebar-lang-item__pct">
                    {item.percentage}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="sidebar-note">
            No byte-level language distribution returned by GitHub Languages API.
          </p>
        )}

        {techTags.length > 0 && (
          <div className="sidebar-tags">
            <span className="sidebar-tags__label">Tags &amp; tools</span>
            <div className="sidebar-tags__list">
              {techTags.map((tag) => (
                <span key={tag} className="sidebar-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="sidebar-note">
          GitHub language stats measure repository file bytes and may not list
          all frameworks or runtime tools.
        </p>
      </div>

      {/* Repository Metadata */}
      <div className="sidebar-box">
        <h3 className="sidebar-box__heading">Repository metadata</h3>
        <dl className="sidebar-meta">
          <div className="sidebar-meta__row">
            <dt>Owner</dt>
            <dd>
              <a
                href={repository.ownerUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{repository.owner}
              </a>
            </dd>
          </div>

          <div className="sidebar-meta__row">
            <dt>Default branch</dt>
            <dd>{repository.defaultBranch}</dd>
          </div>

          <div className="sidebar-meta__row">
            <dt>Visibility</dt>
            <dd className="sidebar-meta__cap">{repository.visibility}</dd>
          </div>

          <div className="sidebar-meta__row">
            <dt>License</dt>
            <dd>{repository.license || 'Not specified'}</dd>
          </div>

          <div className="sidebar-meta__row">
            <dt>Size</dt>
            <dd>{formatRepoSize(repository.sizeKb)}</dd>
          </div>

          <div className="sidebar-meta__row">
            <dt>Created</dt>
            <dd>{formatExactDate(repository.createdAt) || '—'}</dd>
          </div>

          <div className="sidebar-meta__row">
            <dt>Updated</dt>
            <dd>{formatExactDate(repository.updatedAt) || '—'}</dd>
          </div>

          <div className="sidebar-meta__row">
            <dt>Last pushed</dt>
            <dd>{formatExactDate(repository.pushedAt) || '—'}</dd>
          </div>
        </dl>
      </div>

      {/* Contributors */}
      {contributors.length > 0 && (
        <div className="sidebar-box">
          <div className="sidebar-box__head-row">
            <h3 className="sidebar-box__heading">Contributors</h3>
            <Users size={14} className="sidebar-box__icon" aria-hidden="true" />
          </div>
          <ul className="sidebar-contributors">
            {contributors.map((person) => (
              <li key={person.id}>
                <a
                  href={person.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sidebar-contributor"
                >
                  {person.avatarUrl && (
                    <img
                      src={person.avatarUrl}
                      alt=""
                      width="22"
                      height="22"
                      className="sidebar-contributor__avatar"
                      loading="lazy"
                    />
                  )}
                  <span className="sidebar-contributor__login">
                    @{person.login}
                  </span>
                  <span className="sidebar-contributor__commits">
                    {formatNumber(person.contributions)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
