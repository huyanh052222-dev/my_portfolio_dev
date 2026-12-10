import { useState } from 'react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { useProductions } from '../../hooks/useProductions';
import { ProjectCover } from '../ProjectCover/ProjectCover';
import { ProjectImageManager } from '../ProjectImageManager/ProjectImageManager';
import { Garland } from '../Christmas/Garland';
import './ProductionSection.css';

const STATUS_META = {
  live: { label: 'Live', className: 'production-status--live' },
  maintenance: {
    label: 'Maintenance',
    className: 'production-status--maintenance',
  },
  archived: { label: 'Archived', className: 'production-status--archived' },
};

function formatIndex(index) {
  return String(index + 1).padStart(2, '0');
}

function ProductionSpread({ item, index, isDark, onManage }) {
  const statusInfo = STATUS_META[item.status] || STATUS_META.live;
  const repos = item.resolvedRepos || [];
  const showLiveDemo = Boolean(item.liveUrl);
  const singleRepo = repos.length === 1 ? repos[0] : null;
  const themeClass = isDark
    ? 'production-spread--dark'
    : 'production-spread--light';

  return (
    <article className={`production-spread ${themeClass}`}>
      <div className="production-spread__media">
        {showLiveDemo ? (
          <a
            href={item.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="production-spread__media-link"
            aria-label={`Open ${item.name} live website (opens in a new tab)`}
          >
            <ProjectCover
              project={item}
              resolvedImage={item.resolvedImage}
              variant="featured"
              showStatus
            />
          </a>
        ) : (
          <ProjectCover
            project={item}
            resolvedImage={item.resolvedImage}
            variant="featured"
            showStatus
          />
        )}
      </div>

      <div className="production-spread__body">
        <div className="production-spread__topbar">
          <span className="production-spread__index" aria-hidden="true">
            {formatIndex(index)}
          </span>
          <span className={`production-status ${statusInfo.className}`}>
            <span className="production-status__dot" aria-hidden="true" />
            <span>{statusInfo.label}</span>
          </span>
        </div>

        <h3 className="production-spread__title">{item.name}</h3>

        {item.description && (
          <p className="production-spread__desc">{item.description}</p>
        )}

        <dl className="production-spec">
          {item.stack?.length > 0 && (
            <div className="production-spec__row">
              <dt>Stack</dt>
              <dd>
                <ul
                  className="production-spread__stack"
                  aria-label="Technology stack"
                >
                  {item.stack.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </dd>
            </div>
          )}

          {repos.length > 0 && (
            <div className="production-spec__row">
              <dt>{repos.length > 1 ? 'Repositories' : 'Repository'}</dt>
              <dd>
                <ul className="production-spec__repos">
                  {repos.map((repo) => (
                    <li key={repo.fullName}>
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${repo.name} on GitHub (opens in a new tab)`}
                      >
                        {repo.name}{' '}
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}

          {item.role && (
            <div className="production-spec__row">
              <dt>Role</dt>
              <dd>{item.role}</dd>
            </div>
          )}

          {item.responsibilities?.length > 0 && (
            <div className="production-spec__row">
              <dt>Scope</dt>
              <dd>
                <ul
                  className="production-spread__responsibilities"
                  aria-label="Key responsibilities"
                >
                  {item.responsibilities.map((entry) => (
                    <li key={entry}>{entry}</li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
        </dl>

        <div className="production-spread__actions">
          {showLiveDemo && (
            <a
              className="production-btn production-btn--primary"
              href={item.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Live demo <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}

          {singleRepo && (
            <a
              className="production-btn"
              href={singleRepo.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${singleRepo.name} on GitHub (opens in a new tab)`}
            >
              GitHub <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            className="production-manage-btn"
            onClick={() => onManage(item.id)}
            aria-label={`Manage preview image for ${item.name}`}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            Manage preview
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductionSection() {
  const { productions, loading, error } = useProductions({
    featuredOnly: true,
  });
  const [managedId, setManagedId] = useState(null);

  const visibleProductions = productions.slice(0, 3);
  const managedProduction = managedId
    ? visibleProductions.find((item) => item.id === managedId) || null
    : null;

  return (
    <section
      id="production"
      className="section-band section-band--light production-section"
      aria-labelledby="production-heading"
    >
      <Garland seed={2} />
      <div className="container">
        <header className="section-header">
          <span className="section-marker">02 / FEATURED</span>
          <h2 id="production-heading" className="section-title--condensed">
            Production
          </h2>
          <p className="section-lead">
            Selected live builds and deployed projects, curated separately from
            the full repository list.
          </p>
        </header>

        {loading ? (
          <div
            className="production-skeleton"
            role="status"
            aria-label="Loading production projects"
          >
            <div className="production-skeleton__item" />
            <div className="production-skeleton__item" />
            <div className="production-skeleton__item" />
          </div>
        ) : error ? (
          <p className="production-empty" role="status">
            Production projects could not be loaded right now.
          </p>
        ) : visibleProductions.length === 0 ? (
          <p className="production-empty">
            No featured productions are configured yet. Add entries with{' '}
            <code>featured: true</code> in <code>src/config/productions.js</code>.
          </p>
        ) : (
          <div className="production-spreads">
            {visibleProductions.map((item, index) => (
              <ProductionSpread
                key={item.id}
                item={item}
                index={index}
                isDark={index % 2 === 1}
                onManage={setManagedId}
              />
            ))}
          </div>
        )}
      </div>

      {managedProduction && (
        <ProjectImageManager
          project={managedProduction}
          onClose={() => setManagedId(null)}
        />
      )}
    </section>
  );
}
