import './HeroSection.css';
import { SnowCap } from '../Winter/SnowCap';
import { ChristmasTrees } from '../Christmas/ChristmasTrees';

const GITHUB_HANDLE = 'huyanh052222-dev';
const GITHUB_URL = `https://github.com/${GITHUB_HANDLE}`;

export function HeroSection({ profile }) {
  const handle = profile?.login || GITHUB_HANDLE;

  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <ChristmasTrees />
      <div className="hero__inner">
        <div className="hero__copy">
          <p className="hero__tag">SOFTWARE ENGINEER / FULLSTACK DEVELOPER</p>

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
          <SnowCap height={22} seed={17} dips />
          <div className="hero__frame">
            <img
              src="/hero-workspace.jpg"
              alt="Real desk workspace with a Space Black MacBook, desk lamp, stacked books, phone, and earbuds under warm lighting"
              className="hero__photo"
              loading="eager"
              decoding="async"
            />
          </div>
          <figcaption className="hero__caption">
            <span>FIG. 01 — WORKSPACE</span>
            <span>PHOTOGRAPH</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default HeroSection;
