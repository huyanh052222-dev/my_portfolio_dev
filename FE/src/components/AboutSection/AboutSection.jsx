import { SITE_CONTENT } from '../../config/siteContent';
import { Garland } from '../Christmas/Garland';
import './AboutSection.css';

export function AboutSection() {
  const { profile, interests, technicalFocus } = SITE_CONTENT;

  const specs = [
    { label: 'Name', value: profile.name },
    { label: 'Handle', value: profile.handle, mono: true },
    { label: 'Role', value: profile.role },
  ];

  return (
    <section
      id="about"
      className="section-band section-band--dark about"
      aria-labelledby="about-heading"
    >
      <Garland seed={1} />
      <div className="container">
        <header className="section-header about__header">
          <span className="section-marker">01 / PROFILE</span>
          <h2 id="about-heading" className="section-title--condensed">
            About
          </h2>
        </header>

        <div className="about__grid">
          <aside className="about__aside">
            <figure className="about__portrait-frame">
              <img
                src={profile.portrait}
                alt={`Portrait of ${profile.name}`}
                className="about__portrait"
                loading="lazy"
              />
              <figcaption className="about__portrait-caption">
                <span>PORTRAIT · {profile.name.toUpperCase()}</span>
                <span>{profile.handle}</span>
              </figcaption>
            </figure>

            <dl className="about__spec" aria-label="Profile metadata">
              {specs.map(({ label, value, mono }) => (
                <div key={label} className="about__spec-row">
                  <dt>{label}</dt>
                  <dd className={mono ? 'about__spec-mono' : undefined}>{value}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <div className="about__body">
            <p className="about__lead">{profile.bio}</p>
            {profile.extraBio && <p className="about__text">{profile.extraBio}</p>}

            <div className="about__block">
              <h3 className="about__subtitle">Engineering Interests</h3>
              <ol className="about__list">
                {interests.map((item, idx) => (
                  <li key={item} className="about__list-item">
                    <span className="about__idx">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="about__list-text">{item}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="about__block">
              <h3 className="about__subtitle">Technical Focus</h3>
              <ol className="about__focus-list">
                {technicalFocus.map(({ index, title, text }) => (
                  <li key={index} className="about__focus-item">
                    <span className="about__idx">{index}</span>
                    <div>
                      <h4 className="about__focus-title">{title}</h4>
                      <p className="about__focus-text">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
