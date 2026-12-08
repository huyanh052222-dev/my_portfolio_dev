import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Compass,
  Cpu,
  Github,
  Layers,
  Linkedin,
  Terminal,
} from 'lucide-react';
import { DEVELOPER_PROFILE } from '../../config/portfolioConfig';
import { GITHUB_PROFILE_URL, GITHUB_USERNAME } from '../../services/githubService';
import { formatUpdatedDate, getLanguageColor } from '../../utils/formatters';
import { useScrollTimeline } from '../../hooks/useScrollTimeline';
import { PaintTransition } from './PaintTransition';
import { ViewportSiriGlow } from './ViewportSiriGlow';
import './ScrollExperience.css';

const MacBookScene = lazy(() =>
  import('./MacBookScene').then((mod) => ({ default: mod.MacBookScene }))
);

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mql = window.matchMedia(query);
    const handler = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

/**
 * Coordinates the 3D MacBook product showcase, open editorial About spread
 * (left & right floating blocks alternating opposite the laptop), and GLSL
 * black-to-white paint wipe into the Production blueprint workspace.
 */
export function ScrollExperience({
  profile,
  projects = [],
  availableLanguages = [],
  isInitialLoading = false,
  onNavbarThemeChange,
}) {
  const containerRef = useRef(null);
  const [screenProgress, setScreenProgress] = useState(0);
  const [activePhase, setActivePhase] = useState(0);
  const [isStageVisible, setIsStageVisible] = useState(true);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isMobile = useMediaQuery('(max-width: 900px)');

  const handleScreenProgress = useCallback((val) => {
    setScreenProgress(val);
  }, []);

  const handlePhaseChange = useCallback((phase) => {
    setActivePhase(phase);
  }, []);

  const animationStateRef = useScrollTimeline({
    triggerRef: containerRef,
    reducedMotion,
    onQuantizedScreenProgress: handleScreenProgress,
    onPhaseChange: handlePhaseChange,
    onNavbarThemeChange,
  });

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsStageVisible(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const developerName = profile?.name || DEVELOPER_PROFILE.fallbackName;
  const { about } = DEVELOPER_PROFILE;
  const latestRepo = projects[0] || null;
  const totalPublicRepos =
    profile?.publicRepos !== undefined ? profile.publicRepos : projects.length;
  const totalWithLang = availableLanguages.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <div
      ref={containerRef}
      className={`scroll-experience ${
        reducedMotion ? 'scroll-experience--reduced' : ''
      }`}
    >
      {/* Full-viewport 4-sided Siri edge glow overlay strictly ABOVE sticky navbar (z-index: 200) */}
      <ViewportSiriGlow
        animationStateRef={animationStateRef}
        isVisible={isStageVisible}
        reducedMotion={reducedMotion}
      />

      {/* Sticky full-viewport WebGL stage over the transparent animated white grid */}
      <div className="scroll-experience__stage" aria-hidden="true">
        {!reducedMotion && (
          <PaintTransition
            animationStateRef={animationStateRef}
            isVisible={isStageVisible}
          />
        )}

        <Suspense fallback={null}>
          <MacBookScene
            animationStateRef={animationStateRef}
            isVisible={isStageVisible}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </Suspense>

        {/* Dynamic dark-blur text readability scrims synced to opposite side of 3D MacBook */}
        {!reducedMotion && (
          <>
            <div className="story-scrim story-scrim--left" aria-hidden="true" />
            <div className="story-scrim story-scrim--right" aria-hidden="true" />
          </>
        )}
      </div>

      {/* Editorial storytelling overlay */}
      <div className="scroll-experience__story">
        {/* PHASE 1: Hero — Oryzo.ai-Inspired Asymmetric Industrial-Design Studio Hero */}
        <section
          id="home"
          className="story-beat story-beat--hero"
          aria-labelledby="hero-heading"
        >
          {/* Vertical right-edge warm cream tab (like ORYZO-1 MODEL) */}
          <div className="oryzo-hero__side-tab" aria-hidden="true">
            <span className="oryzo-hero__side-dot" />
            <span>DEVATLAS-3D PORTFOLIO</span>
          </div>

          <div className="oryzo-hero">
            {/* Upper-left monumental cream wordmark + tracked eyebrow straddling oak desk & cutting mat */}
            <div className="oryzo-hero__brand-block">
              <p className="oryzo-hero__eyebrow">
                BUILT FOR CODE. ENGINEERED FOR CRAFT.
              </p>
              <h1 id="hero-heading" className="oryzo-hero__wordmark">
                DEVATLAS
              </h1>
            </div>

            {/* Mid-right editorial description positioned directly beside the 3D Space Black MacBook */}
            <div className="oryzo-hero__copy">
              <p className="oryzo-hero__subtitle">
                {profile?.bio || DEVELOPER_PROFILE.headlineIntro}
              </p>
            </div>

            {/* Bottom bar: Translucent taupe studio card (left), Scroll cue (center), Glowing amber card (right) */}
            <div className="oryzo-hero__footer">
              <aside className="oryzo-hero__card" aria-label="Developer credit">
                <p className="oryzo-hero__card-head">
                  ENGINEERED BY
                  <br />
                  {developerName.toUpperCase()},
                  <br />
                  {DEVELOPER_PROFILE.role.toUpperCase()} &amp;
                  <br />
                  FRONTEND ARCHITECT.
                </p>

                <hr className="oryzo-hero__card-divider" />

                <p className="oryzo-hero__card-sub">
                  Your engineering journey, mapped through live GitHub
                  repositories.
                </p>

                <div className="oryzo-hero__card-links">
                  <a
                    href={GITHUB_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="oryzo-hero__social"
                  >
                    <Github size={12} aria-hidden="true" />
                    <span>@{GITHUB_USERNAME}</span>
                    <ArrowUpRight size={11} aria-hidden="true" />
                  </a>

                  {DEVELOPER_PROFILE.socials.linkedin && (
                    <a
                      href={DEVELOPER_PROFILE.socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="oryzo-hero__social"
                    >
                      <Linkedin size={12} aria-hidden="true" />
                      <span>LinkedIn</span>
                      <ArrowUpRight size={11} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </aside>

              {!reducedMotion && (
                <div className="oryzo-hero__scroll" aria-hidden="true">
                  <span className="oryzo-hero__scroll-ring">
                    <ArrowDown size={11} />
                  </span>
                  <span>SCROLL TO CONTINUE</span>
                </div>
              )}

              <div className="oryzo-hero__right-cta">
                <a href="#featured" className="oryzo-hero__quick-link">
                  <span>FEATURED WORK</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>

                <a
                  href="#projects"
                  className="oryzo-hero__action-card"
                  aria-label="Explore all GitHub projects"
                >
                  <span className="oryzo-hero__action-bg" aria-hidden="true">
                    ATLAS
                  </span>
                  <span className="oryzo-hero__action-label">EXPLORE</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* PHASE 2A: About Me — Left Editorial Column (MacBook sits on the RIGHT) */}
        <section
          id="about"
          className="story-beat story-beat--editorial"
          aria-labelledby="about-heading"
        >
          <div className="container editorial-spread">
            <div className="editorial-rail editorial-rail--left">
              <article className="editorial-block">
                <span className="editorial-kicker">01 / Profile</span>
                <h2 id="about-heading" className="editorial-title">
                  About Me
                </h2>
                <p className="editorial-lead">
                  {profile?.bio || about.biographyPlaceholder}
                </p>

                <div className="editorial-meta-strip">
                  <span className="editorial-meta-item">
                    <Terminal size={13} aria-hidden="true" />
                    <span>@{GITHUB_USERNAME}</span>
                  </span>
                  <span className="editorial-meta-item">
                    <Layers size={13} aria-hidden="true" />
                    <span>
                      {isInitialLoading
                        ? 'Syncing repos…'
                        : `${totalPublicRepos} public repos`}
                    </span>
                  </span>
                  <span className="editorial-meta-item">
                    <Compass size={13} aria-hidden="true" />
                    <span>Frontend &amp; Web Systems</span>
                  </span>
                </div>
              </article>

              <article className="editorial-block editorial-block--ruled">
                <span className="editorial-kicker">Development philosophy</span>
                <blockquote className="editorial-quote">
                  {about.philosophy}
                </blockquote>
              </article>
            </div>
          </div>
        </section>

        {/* PHASE 2B: About Me Supporting Details — Right Editorial Column (MacBook glides to LEFT) */}
        <section
          className="story-beat story-beat--editorial"
          aria-label="Engineering interests, focus, and learning journey"
        >
          <div className="container editorial-spread">
            <div className="editorial-rail editorial-rail--right">
              <article className="editorial-block">
                <span className="editorial-kicker">02 / Interests</span>
                <h3 className="editorial-subheading">
                  Software engineering interests
                </h3>
                <ul className="editorial-icon-list">
                  {about.interests.map((item, idx) => {
                    const IconComponent =
                      idx === 0 ? Layers : idx === 1 ? Cpu : Code2;
                    return (
                      <li key={item} className="editorial-icon-list__item">
                        <span
                          className="editorial-icon-list__icon"
                          aria-hidden="true"
                        >
                          <IconComponent size={14} />
                        </span>
                        <span>{item}</span>
                      </li>
                    );
                  })}
                </ul>
              </article>

              <article className="editorial-block editorial-block--ruled">
                <span className="editorial-kicker">Technical focus</span>
                <h3 className="editorial-subheading">
                  Systems, interfaces &amp; web architecture
                </h3>
                <div className="editorial-focus-tags">
                  {DEVELOPER_PROFILE.currentFocus.map((item) => (
                    <span key={item} className="editorial-focus-tag">
                      {item}
                    </span>
                  ))}
                </div>
                <ul className="editorial-list">
                  {about.technicalFocus.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>

              <article className="editorial-block editorial-block--surface">
                <div className="editorial-head-row">
                  <span className="editorial-kicker">
                    Learning journey &amp; goals
                  </span>
                  <span className="editorial-editable">Editable</span>
                </div>
                <p className="editorial-body">{about.learningJourney}</p>
                <p className="editorial-body editorial-body--secondary">
                  {about.goals}
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* PHASE 3: Live Screen Showcase — Left Editorial Narrative (MacBook spotlights RIGHT) */}
        <section
          className="story-beat story-beat--editorial"
          aria-labelledby="workflow-heading"
        >
          <div className="container editorial-spread">
            <div className="editorial-rail editorial-rail--left">
              <article className="editorial-block">
                <span className="editorial-kicker">
                  {screenProgress < 0.44
                    ? '03 / Editor & terminal'
                    : '03 / Live preview in motion'}
                </span>
                <h2 id="workflow-heading" className="editorial-title">
                  From code to interactive software
                </h2>
                <p className="editorial-lead">
                  Watch the workspace move from syntax-highlighted modules and
                  terminal builds into a live scrolling browser preview —
                  grounded directly in public GitHub data.
                </p>
              </article>

              <article className="editorial-block editorial-block--ruled">
                <dl className="editorial-telemetry">
                  <div className="editorial-telemetry__row">
                    <dt>GitHub source</dt>
                    <dd>@{GITHUB_USERNAME}</dd>
                  </div>
                  <div className="editorial-telemetry__row">
                    <dt>Repositories indexed</dt>
                    <dd>
                      {isInitialLoading
                        ? 'Syncing…'
                        : `${projects.length} of ${totalPublicRepos}`}
                    </dd>
                  </div>
                  <div className="editorial-telemetry__row">
                    <dt>Latest update</dt>
                    <dd>
                      {latestRepo
                        ? `${latestRepo.name} · ${formatUpdatedDate(latestRepo.updatedAt)}`
                        : isInitialLoading
                          ? 'Checking…'
                          : '—'}
                    </dd>
                  </div>
                </dl>

                {availableLanguages.length > 0 && (
                  <div className="editorial-langs">
                    <div className="editorial-langs__bar" aria-hidden="true">
                      {availableLanguages.slice(0, 5).map(({ language, count }) => {
                        const pct =
                          totalWithLang > 0 ? (count / totalWithLang) * 100 : 0;
                        return (
                          <span
                            key={language}
                            style={{
                              width: `${Math.max(pct, 6)}%`,
                              backgroundColor: getLanguageColor(language),
                            }}
                          />
                        );
                      })}
                    </div>
                    <ul className="editorial-langs__list">
                      {availableLanguages.slice(0, 5).map(({ language, count }) => (
                        <li key={language}>
                          <span
                            className="editorial-langs__dot"
                            style={{ backgroundColor: getLanguageColor(language) }}
                            aria-hidden="true"
                          />
                          <span>{language}</span>
                          <small>{count}</small>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="editorial-focus-tags">
                  {DEVELOPER_PROFILE.currentFocus.map((item) => (
                    <span key={item} className="editorial-focus-tag">
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* PHASE 4: Exit Left + Organic Black-to-White Paint Wipe into Production */}
        {!reducedMotion && (
          <section
            className={`story-beat story-beat--transition ${
              activePhase === 3 ? 'story-beat--transition-active' : ''
            }`}
            aria-label="Transitioning to Production workspace"
          >
            <div className="container story-transition__inner">
              <p className="story-transition__label">Entering Production</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
