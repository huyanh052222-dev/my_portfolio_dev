import { ArrowDown, ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../../config/portfolioConfig';
import { GITHUB_PROFILE_URL, GITHUB_USERNAME } from '../../services/githubService';
import { formatUpdatedDate, getLanguageColor } from '../../utils/formatters';
import './Hero.css';

export function Hero({
  profile,
  projects = [],
  availableLanguages = [],
  isInitialLoading = false,
}) {
  const developerName = profile?.name || DEVELOPER_PROFILE.fallbackName;
  const latestRepo = projects[0] || null;
  const totalPublicRepos =
    profile?.publicRepos !== undefined ? profile.publicRepos : projects.length;

  const topLanguages = availableLanguages.slice(0, 4);
  const totalCategorized = availableLanguages.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <section id="home" className="hero" aria-labelledby="hero-heading">
      <div className="container hero__layout">
        <div className="hero__content">
          <p className="hero__intro-line">
            <span className="hero__intro-name">{developerName}</span>
            <span className="hero__intro-sep" aria-hidden="true">
              /
            </span>
            <span className="hero__intro-role">{DEVELOPER_PROFILE.role}</span>
          </p>

          <h1 id="hero-heading" className="hero__title">
            Building. Learning. Engineering.
          </h1>

          <p className="hero__description">
            {profile?.bio || DEVELOPER_PROFILE.headlineIntro}
          </p>

          <div className="hero__focus" aria-label="Current focus and technologies">
            <span className="hero__focus-label">Current focus</span>
            <ul className="hero__focus-list">
              {DEVELOPER_PROFILE.currentFocus.map((item) => (
                <li key={item} className="hero__focus-item">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="hero__actions">
            <a href="#projects" className="hero__btn hero__btn--primary">
              <span>Explore projects</span>
              <ArrowDown size={15} aria-hidden="true" />
            </a>

            <a href="#featured" className="hero__btn hero__btn--secondary">
              <span>Featured work</span>
            </a>
          </div>

          <div className="hero__socials" aria-label="Social links">
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hero__social-link"
            >
              <Github size={14} aria-hidden="true" />
              <span>github.com/{GITHUB_USERNAME}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>

            {DEVELOPER_PROFILE.socials.linkedin ? (
              <a
                href={DEVELOPER_PROFILE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hero__social-link"
              >
                <Linkedin size={14} aria-hidden="true" />
                <span>LinkedIn</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ) : (
              <span
                className="hero__social-placeholder"
                title="Add your LinkedIn URL in src/config/portfolioConfig.js"
              >
                <Linkedin size={14} aria-hidden="true" />
                <span>LinkedIn (editable placeholder)</span>
              </span>
            )}
          </div>
        </div>

        <aside className="hero__panel" aria-label="GitHub repository telemetry">
          <div className="hero__panel-header">
            <div className="hero__identity">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt=""
                  width="36"
                  height="36"
                  className="hero__avatar"
                />
              ) : (
                <span className="hero__avatar-fallback" aria-hidden="true">
                  <Github size={16} />
                </span>
              )}

              <div className="hero__identity-text">
                <span className="hero__name">{developerName}</span>
                <a
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero__handle"
                >
                  @{GITHUB_USERNAME}
                </a>
              </div>
            </div>

            <span className="hero__sync" title="Connected to GitHub REST API">
              <span className="hero__sync-dot" aria-hidden="true" />
              <span>Live API</span>
            </span>
          </div>

          <dl className="hero__telemetry">
            <div className="hero__telemetry-row">
              <dt>Repository index</dt>
              <dd>
                {isInitialLoading
                  ? 'Syncing…'
                  : `${projects.length} of ${totalPublicRepos} loaded`}
              </dd>
            </div>

            <div className="hero__telemetry-row">
              <dt>Latest activity</dt>
              <dd>
                {latestRepo
                  ? formatUpdatedDate(latestRepo.updatedAt)
                  : isInitialLoading
                    ? 'Checking…'
                    : 'No public repos'}
              </dd>
            </div>

            <div className="hero__telemetry-row">
              <dt>Recent repository</dt>
              <dd className="hero__telemetry-repo">
                {latestRepo ? (
                  <a
                    href={latestRepo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {latestRepo.name}
                  </a>
                ) : isInitialLoading ? (
                  'Loading…'
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>

          <div className="hero__lang-summary">
            <div className="hero__lang-header">
              <span>Language distribution</span>
              <span className="hero__lang-note">
                {topLanguages.length > 0
                  ? `${availableLanguages.length} detected`
                  : 'Waiting on data'}
              </span>
            </div>

            <div
              className="hero__lang-bar"
              role="img"
              aria-label={
                topLanguages.length > 0
                  ? `Top languages: ${topLanguages
                      .map((l) => `${l.language} (${l.count})`)
                      .join(', ')}`
                  : 'Language distribution bar'
              }
            >
              {topLanguages.length > 0 ? (
                topLanguages.map(({ language, count }) => {
                  const pct =
                    totalCategorized > 0 ? (count / totalCategorized) * 100 : 0;
                  return (
                    <span
                      key={language}
                      className="hero__lang-segment"
                      style={{
                        width: `${Math.max(pct, 6)}%`,
                        backgroundColor: getLanguageColor(language),
                      }}
                      title={`${language}: ${count}`}
                    />
                  );
                })
              ) : (
                <span className="hero__lang-segment hero__lang-segment--empty" />
              )}
            </div>

            {topLanguages.length > 0 && (
              <ul className="hero__lang-legend">
                {topLanguages.map(({ language, count }) => (
                  <li key={language} className="hero__lang-item">
                    <span
                      className="hero__lang-dot"
                      style={{ backgroundColor: getLanguageColor(language) }}
                      aria-hidden="true"
                    />
                    <span>{language}</span>
                    <span className="hero__lang-count">{count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
