import { SITE_CONTENT } from '../../config/siteContent';
import './AboutSection.css';

export function AboutSection() {
  const { profile, interests, technologies } = SITE_CONTENT;

  const specs = [
    { label: 'Handle', value: profile.handle, mono: true },
    { label: 'Role', value: profile.role },
    { label: 'Focus', value: profile.focus },
  ];

  return (
    <section id="about" className="section-band about" aria-labelledby="about-heading">
      <div className="container about__grid">
        <aside className="about__aside">
          <div className="about__header">
            <span className="section-index">01 / PROFILE</span>
            <h2 id="about-heading" className="section-title">About</h2>
          </div>

          <dl className="about__spec" aria-label="Profile summary">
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
            <h3 className="about__subtitle">Engineering interests</h3>
            <ul className="about__list">
              {interests.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="about__block">
            <h3 className="about__subtitle">Core stack</h3>
            <dl className="about__tech">
              {technologies.map(({ group, items }) => (
                <div key={group} className="about__tech-row">
                  <dt>{group}</dt>
                  <dd>{items.join(' · ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
