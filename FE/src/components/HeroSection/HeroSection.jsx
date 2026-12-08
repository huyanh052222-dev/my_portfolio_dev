import { Component, lazy, Suspense, useState } from 'react';
import './HeroSection.css';

const StaticScene = lazy(() => import('../Experience/StaticScene'));

const GITHUB_HANDLE = 'huyanh052222-dev';
const GITHUB_URL = `https://github.com/${GITHUB_HANDLE}`;

function canUseScene() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia('(prefers-reduced-data: reduce)').matches) return false;
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroSection({ profile }) {
  const [sceneEnabled] = useState(canUseScene);
  const handle = profile?.login || GITHUB_HANDLE;

  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="hero__inner">
        <div className="hero__copy">
          <p className="hero__tag">SOFTWARE ENGINEER / FRONTEND DEVELOPER</p>

          <h1 id="hero-title" className="hero__title">
            DEVATLAS
          </h1>

          <p className="hero__intro">
            Web interfaces built with systems discipline — live products and
            public code.
          </p>

          <div className="hero__actions">
            <a className="hero__btn hero__btn--primary" href="#production">
              View production
            </a>
            <a
              className="hero__btn hero__btn--secondary"
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a className="hero__btn hero__btn--secondary" href="#contact">
              Contact
            </a>
          </div>

          <dl className="hero__specs">
            <div className="hero__spec">
              <dt>HANDLE</dt>
              <dd>@{handle}</dd>
            </div>
            <div className="hero__spec">
              <dt>LOCATION / FOCUS</dt>
              <dd>Frontend &amp; Systems</dd>
            </div>
            <div className="hero__spec">
              <dt>ARCHIVE</dt>
              <dd>03 Production · Live GitHub</dd>
            </div>
          </dl>
        </div>

        <figure className="hero__figure">
          <div
            className="hero__frame"
            role="img"
            aria-label="A closed Space Black laptop on an oak desk with a green cutting mat, lit by low golden sunlight."
          >
            {sceneEnabled && (
              <div className="hero__canvas" aria-hidden="true">
                <SceneBoundary>
                  <Suspense fallback={null}>
                    <StaticScene />
                  </Suspense>
                </SceneBoundary>
              </div>
            )}
          </div>
          <figcaption className="hero__caption">
            <span>FIG. 01 — WORKSPACE</span>
            <span>STATIC 3D</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default HeroSection;
