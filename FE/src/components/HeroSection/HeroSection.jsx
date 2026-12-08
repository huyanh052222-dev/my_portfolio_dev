import { ArrowUpRight } from 'lucide-react';
import { HeroSystemMatrix } from './HeroSystemMatrix';
import './HeroSection.css';

const GITHUB_HANDLE = 'huyanh052222-dev';
const GITHUB_URL = `https://github.com/${GITHUB_HANDLE}`;

export function HeroSection({ profile, projects }) {
  const handle = profile?.login || GITHUB_HANDLE;

  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span>{handle.toUpperCase()}</span>
            <span aria-hidden="true">·</span>
            <span>SOFTWARE ENGINEER</span>
          </p>

          <h1 id="hero-title" className="hero__title">
            Web interfaces, built with systems discipline.
          </h1>

          <p className="hero__intro">
            Selected live products and public GitHub repositories, documented
            and open to inspect.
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
              GitHub profile <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>

          <dl className="hero__specs">
            <div className="hero__spec">
              <dt>Focus</dt>
              <dd>Frontend &amp; Web Platform</dd>
            </div>
            <div className="hero__spec">
              <dt>Source</dt>
              <dd>github.com/{handle}</dd>
            </div>
          </dl>
        </div>

        <div className="hero__visual">
          <HeroSystemMatrix profile={profile} projects={projects} />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
