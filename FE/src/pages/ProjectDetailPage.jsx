import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Calendar,
  FileText,
  GitBranch,
  GitCommitHorizontal,
  GitFork,
  Globe,
  Layers,
  Scale,
  Star,
} from 'lucide-react';
import { useProjectsContext } from '../context/ProjectsContext';
import { useProjectDetails } from '../hooks/useProjectDetails';
import { useRepositoryReadme } from '../hooks/useRepositoryReadme';
import { useCommitHistory } from '../hooks/useCommitHistory';
import { useBranches } from '../hooks/useBranches';
import { ProjectCover } from '../components/ProjectCover/ProjectCover';
import { ProjectSidebar } from '../components/ProjectSidebar/ProjectSidebar';
import { ProjectReadme } from '../components/ProjectReadme/ProjectReadme';
import { CommitHistory } from '../components/CommitHistory/CommitHistory';
import { BranchList } from '../components/BranchList/BranchList';
import { RelatedProjects } from '../components/RelatedProjects/RelatedProjects';
import { ExploreMore } from '../components/ExploreMore/ExploreMore';
import { ErrorState } from '../components/ErrorState/ErrorState';
import {
  formatExactDate,
  formatNumber,
  formatRepoSize,
  formatUpdatedDate,
  getLanguageColor,
} from '../utils/formatters';
import './ProjectDetailPage.css';

export function ProjectDetailPage() {
  const { owner = '', repo = '' } = useParams();
  const navigate = useNavigate();
  const { projectsState, statsState } = useProjectsContext();

  // Scroll to top cleanly when opening or switching project detail pages
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [owner, repo]);

  // Reuse cached repository from homepage pagination for immediate header paint
  const cachedRepo = useMemo(
    () =>
      projectsState.projects.find(
        (item) =>
          item.owner?.toLowerCase() === owner.toLowerCase() &&
          item.name?.toLowerCase() === repo.toLowerCase()
      ) || null,
    [projectsState.projects, owner, repo]
  );

  const {
    repository,
    languages,
    contributors,
    loading: repoLoading,
    metaLoading,
    error: repoError,
    retry: retryRepo,
  } = useProjectDetails(owner, repo, cachedRepo);

  const {
    readme,
    loading: readmeLoading,
    error: readmeError,
    retry: retryReadme,
  } = useRepositoryReadme(owner, repo);

  const {
    commits,
    hasMore: hasMoreCommits,
    loading: commitsLoading,
    loadingMore: commitsLoadingMore,
    error: commitsError,
    loadMore: loadMoreCommits,
    retry: retryCommits,
  } = useCommitHistory(owner, repo);

  const {
    branches,
    loading: branchesLoading,
    error: branchesError,
    retry: retryBranches,
  } = useBranches(owner, repo);

  // Update document title for active project case study
  useEffect(() => {
    if (repo) {
      document.title = `${repo} — DevAtlas`;
    }
    return () => {
      document.title = 'DevAtlas — Engineering Portfolio';
    };
  }, [repo]);

  const handleBackToProjects = () => {
    navigate('/', { state: { scrollTo: 'projects' } });
  };

  return (
    <div className="project-detail">
      <div className="container">
        {/* A. Navigation Header */}
        <div className="project-detail__nav">
          <button
            type="button"
            className="project-detail__back"
            onClick={handleBackToProjects}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Projects</span>
          </button>

          <nav className="project-detail__breadcrumb" aria-label="Breadcrumb">
            <span>Projects</span>
            <span aria-hidden="true">/</span>
            <span>{owner}</span>
            <span aria-hidden="true">/</span>
            <span className="project-detail__crumb-current">{repo}</span>
          </nav>
        </div>

        {repoError && !repository ? (
          <div className="project-detail__fatal">
            <ErrorState error={repoError} onRetry={retryRepo} />
          </div>
        ) : (
          <>
            {/* B. Large Project Cover */}
            <div className="project-detail__cover-wrap">
              <ProjectCover
                project={
                  repository || {
                    owner,
                    name: repo,
                    language: null,
                    coverImage: null,
                  }
                }
                variant="hero"
              />
            </div>

            {/* Case-Study Quick Section Navigation */}
            <nav
              className="project-detail__subnav"
              aria-label="Case study sections"
            >
              <a href="#detail-overview" className="detail-subnav__pill">
                <BookOpen size={13} aria-hidden="true" />
                <span>Overview</span>
              </a>
              <a href="#detail-readme" className="detail-subnav__pill">
                <FileText size={13} aria-hidden="true" />
                <span>README</span>
              </a>
              <a href="#detail-commits" className="detail-subnav__pill">
                <GitCommitHorizontal size={13} aria-hidden="true" />
                <span>
                  Commits
                  {commits.length > 0 ? ` (${commits.length})` : ''}
                </span>
              </a>
              <a href="#detail-branches" className="detail-subnav__pill">
                <GitBranch size={13} aria-hidden="true" />
                <span>
                  Branches
                  {branches.length > 0 ? ` (${branches.length})` : ''}
                </span>
              </a>
            </nav>

            {/* C. Two-Column Case Study Layout */}
            <div className="project-detail__layout">
              <div className="project-detail__main">
                {/* D. Project Overview */}
                <section
                  id="detail-overview"
                  className="detail-panel detail-overview"
                  aria-labelledby="project-title"
                >
                  {repoLoading && !repository ? (
                    <div className="overview-skeleton" aria-label="Loading overview">
                      <div className="overview-skeleton__title" />
                      <div className="overview-skeleton__desc" />
                      <div className="overview-skeleton__grid" />
                    </div>
                  ) : (
                    repository && (
                      <div className="detail-overview__content">
                        <div className="detail-overview__header">
                          <div className="detail-overview__title-row">
                            <h1 id="project-title" className="detail-overview__title">
                              {repository.name}
                            </h1>
                            <div className="detail-overview__badges">
                              <span className="detail-overview__badge">
                                <Globe size={11} aria-hidden="true" />
                                <span>{repository.visibility}</span>
                              </span>
                              {repository.is_featured && (
                                <span className="detail-overview__badge detail-overview__badge--accent">
                                  Featured
                                </span>
                              )}
                              {repository.isFork && (
                                <span className="detail-overview__badge">Fork</span>
                              )}
                              {repository.isArchived && (
                                <span className="detail-overview__badge detail-overview__badge--warn">
                                  Archived
                                </span>
                              )}
                            </div>
                          </div>

                          <p
                            className={`detail-overview__desc ${
                              !repository.description
                                ? 'detail-overview__desc--muted'
                                : ''
                            }`}
                          >
                            {repository.description ||
                              repository.featuredSummary ||
                              'No repository description provided on GitHub.'}
                          </p>
                        </div>

                        <dl className="detail-overview__facts">
                          <div className="overview-fact">
                            <dt>
                              <GitBranch size={13} aria-hidden="true" />
                              <span>Default branch</span>
                            </dt>
                            <dd>{repository.defaultBranch}</dd>
                          </div>

                          <div className="overview-fact">
                            <dt>
                              <Star size={13} aria-hidden="true" />
                              <span>Stars</span>
                            </dt>
                            <dd>{formatNumber(repository.stars)}</dd>
                          </div>

                          <div className="overview-fact">
                            <dt>
                              <GitFork size={13} aria-hidden="true" />
                              <span>Forks</span>
                            </dt>
                            <dd>{formatNumber(repository.forks)}</dd>
                          </div>

                          <div className="overview-fact">
                            <dt>
                              <AlertCircle size={13} aria-hidden="true" />
                              <span>Open issues</span>
                            </dt>
                            <dd>{formatNumber(repository.openIssues)}</dd>
                          </div>

                          <div className="overview-fact">
                            <dt>
                              <Calendar size={13} aria-hidden="true" />
                              <span>Created</span>
                            </dt>
                            <dd>{formatExactDate(repository.createdAt) || '—'}</dd>
                          </div>

                          <div className="overview-fact">
                            <dt>
                              <Calendar size={13} aria-hidden="true" />
                              <span>Last updated</span>
                            </dt>
                            <dd title={formatExactDate(repository.updatedAt)}>
                              {formatUpdatedDate(repository.updatedAt)}
                            </dd>
                          </div>

                          <div className="overview-fact">
                            <dt>
                              <Calendar size={13} aria-hidden="true" />
                              <span>Last pushed</span>
                            </dt>
                            <dd title={formatExactDate(repository.pushedAt)}>
                              {formatUpdatedDate(repository.pushedAt)}
                            </dd>
                          </div>

                          <div className="overview-fact">
                            <dt>
                              <Scale size={13} aria-hidden="true" />
                              <span>License</span>
                            </dt>
                            <dd>{repository.license || 'Not specified'}</dd>
                          </div>
                        </dl>

                        {/* Architecture & Modules Snapshot (100% live GitHub metadata) */}
                        <div className="detail-arch">
                          <div className="detail-arch__head">
                            <Layers size={14} aria-hidden="true" />
                            <span>Architecture &amp; Modules</span>
                          </div>
                          <div className="detail-arch__grid">
                            <div className="detail-arch__item">
                              <span className="detail-arch__label">Primary stack</span>
                              <span className="detail-arch__value">
                                {repository.language ? (
                                  <>
                                    <span
                                      className="detail-arch__dot"
                                      style={{
                                        backgroundColor: getLanguageColor(
                                          repository.language
                                        ),
                                      }}
                                      aria-hidden="true"
                                    />
                                    {repository.language}
                                  </>
                                ) : (
                                  'Multi-file repository'
                                )}
                              </span>
                            </div>
                            <div className="detail-arch__item">
                              <span className="detail-arch__label">Repository footprint</span>
                              <span className="detail-arch__value">
                                {formatRepoSize(repository.sizeKb)}
                              </span>
                            </div>
                            <div className="detail-arch__item">
                              <span className="detail-arch__label">Branch topology</span>
                              <span className="detail-arch__value">
                                {branches.length > 0
                                  ? `${branches.length} ${branches.length === 1 ? 'branch' : 'branches'} (${repository.defaultBranch})`
                                  : repository.defaultBranch}
                              </span>
                            </div>
                          </div>
                          {Array.from(
                            new Set([
                              ...(repository.topics || []),
                              ...(repository.extraTags || []),
                            ])
                          ).length > 0 && (
                            <div className="detail-arch__modules">
                              {Array.from(
                                new Set([
                                  ...(repository.topics || []),
                                  ...(repository.extraTags || []),
                                ])
                              ).map((mod) => (
                                <span key={mod} className="detail-arch__chip">
                                  {mod}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  )}
                </section>

                {/* E. README Section */}
                <div id="detail-readme" className="detail-anchor-wrap">
                  <ProjectReadme
                    owner={owner}
                    repo={repo}
                    defaultBranch={repository?.defaultBranch || 'main'}
                    readme={readme}
                    loading={readmeLoading}
                    error={readmeError}
                    onRetry={retryReadme}
                  />
                </div>

                {/* F. Commit & Push History */}
                <div id="detail-commits" className="detail-anchor-wrap">
                  <CommitHistory
                    commits={commits}
                    hasMore={hasMoreCommits}
                    loading={commitsLoading}
                    loadingMore={commitsLoadingMore}
                    error={commitsError}
                    onLoadMore={loadMoreCommits}
                    onRetry={retryCommits}
                  />
                </div>

                {/* G. Branch Information */}
                <div id="detail-branches" className="detail-anchor-wrap">
                  <BranchList
                    branches={branches}
                    defaultBranch={repository?.defaultBranch || 'main'}
                    loading={branchesLoading}
                    error={branchesError}
                    onRetry={retryBranches}
                  />
                </div>
              </div>

              {/* Right Sidebar */}
              <ProjectSidebar
                repository={repository}
                languages={languages}
                contributors={contributors}
                metaLoading={metaLoading}
              />
            </div>

            {/* 4. Related Projects */}
            <RelatedProjects
              currentOwner={owner}
              currentRepo={repo}
              projects={projectsState.projects}
              count={3}
            />

            {/* 5. Explore More CTA */}
            <ExploreMore
              totalReposCount={
                statsState.profile?.publicRepos || projectsState.projects.length
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
