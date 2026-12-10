import { useRef } from 'react';
import { useOptionalProjectsContext } from '../../context/ProjectsContext';
import { BATCH_SIZE } from '../../reducers/projectReducer';
import { ProjectToolbar } from '../ProjectToolbar/ProjectToolbar';
import { ProjectCard } from '../ProjectCard/ProjectCard';
import { LoadingState } from '../LoadingState/LoadingState';
import { ErrorState } from '../ErrorState/ErrorState';
import { Garland } from '../Christmas/Garland';
import './ProjectSection.css';

export function ProjectSection({
  projects,
  visibleProjects,
  availableLanguages,
  searchQuery,
  selectedLanguage,
  sortBy,
  hasMore,
  error,
  notice: noticeProp,
  totalMatches: totalMatchesProp,
  canShowLess: canShowLessProp,
  hasActiveFilters,
  isInitialLoading,
  onSearchChange,
  onLanguageChange,
  onSortChange,
  onLoadMore,
  onShowLess: onShowLessProp,
  onRetry,
  onClearFilters,
}) {
  const sectionRef = useRef(null);
  const ctx = useOptionalProjectsContext();
  const notice = noticeProp ?? ctx?.projectsState?.notice ?? null;
  const totalMatches =
    totalMatchesProp ??
    ctx?.projectsState?.totalMatches ??
    visibleProjects.length;
  const canShowLess =
    canShowLessProp ??
    ctx?.projectsState?.canShowLess ??
    visibleProjects.length > BATCH_SIZE;
  const onShowLess = onShowLessProp ?? ctx?.projectsState?.showLess;

  const hasAny = projects.length > 0;
  const showZeroRepos = !isInitialLoading && !error && !hasAny;
  const showNoMatch = !isInitialLoading && hasAny && totalMatches === 0;
  const showList = visibleProjects.length > 0;

  let status = '';
  if (isInitialLoading) status = 'Loading repositories…';
  else if (hasAny && totalMatches === 0) status = 'No repositories match.';
  else if (hasAny)
    status = `Showing ${visibleProjects.length} of ${totalMatches} ${
      totalMatches === 1 ? 'repository' : 'repositories'
    }${hasActiveFilters ? ' (filtered)' : ''}`;

  function handleShowLess() {
    if (!onShowLess) return;
    onShowLess();
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 0) {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  }

  return (
    <section
      ref={sectionRef}
      id="repositories"
      className="section-band section-band--dark project-section"
      aria-labelledby="repositories-heading"
    >
      <Garland seed={3} />
      <div className="container">
        <header className="section-header">
          <span className="section-marker">03 / ARCHIVE</span>
          <h2
            id="repositories-heading"
            className="section-title section-title--condensed"
          >
            REPOSITORIES
          </h2>
          <p className="section-lead">
            Public GitHub repositories, synced live from huyanh052222-dev.
          </p>
        </header>

        {notice && <ErrorState error={notice} onRetry={onRetry} compact />}

        {(hasAny || isInitialLoading) && (
          <ProjectToolbar
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            selectedLanguage={selectedLanguage}
            onLanguageChange={onLanguageChange}
            sortBy={sortBy}
            onSortChange={onSortChange}
            availableLanguages={availableLanguages}
            totalLoadedCount={projects.length}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={onClearFilters}
          />
        )}

        <p className="project-section__status" aria-live="polite" aria-atomic="true">
          {status}
        </p>

        {isInitialLoading && <LoadingState />}

        {!isInitialLoading && error && !hasAny && (
          <ErrorState error={error} onRetry={onRetry} />
        )}

        {showZeroRepos && (
          <div className="project-empty">
            <h3 className="project-empty__title">No public repositories yet</h3>
            <p className="project-empty__message">
              This GitHub account has no public repositories to show.
            </p>
          </div>
        )}

        {showNoMatch && (
          <div className="project-empty">
            <h3 className="project-empty__title">No repositories match</h3>
            <p className="project-empty__message">
              Nothing matches the current search or language filter.
            </p>
            <button
              type="button"
              className="project-empty__btn"
              onClick={onClearFilters}
            >
              Clear filters
            </button>
          </div>
        )}

        {showList && (
          <ol className="repo-list">
            {visibleProjects.map((project, idx) => (
              <li key={project.id} className="repo-list__item">
                <ProjectCard project={project} index={idx + 1} />
              </li>
            ))}
          </ol>
        )}

        {showList && (hasMore || (canShowLess && onShowLess)) && (
          <div className="repo-actions">
            {hasMore && (
              <button
                type="button"
                className="repo-actions__btn repo-actions__btn--primary"
                onClick={onLoadMore}
              >
                Load more
              </button>
            )}
            {canShowLess && onShowLess && (
              <button
                type="button"
                className="repo-actions__btn"
                onClick={handleShowLess}
              >
                Show less
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
