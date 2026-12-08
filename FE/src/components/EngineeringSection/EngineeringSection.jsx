import { SITE_CONTENT } from '../../config/siteContent';
import './EngineeringSection.css';

export function EngineeringSection() {
  const { intro, interests, stack, journey, principles } = SITE_CONTENT.engineering;

  return (
    <section
      id="engineering"
      className="section-band eng"
      aria-labelledby="engineering-heading"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-index">04 / ENGINEERING</span>
          <h2 id="engineering-heading" className="section-title">
            Engineering
          </h2>
          <p className="section-lead">{intro}</p>
        </header>

        <div className="eng__split">
          <div className="eng__panel">
            <h3 className="eng__block-label">Technical interests</h3>
            <ul className="eng__interests">
              {interests.map(({ title, text }) => (
                <li key={title} className="eng__interest-item">
                  <h4 className="eng__interest-title">{title}</h4>
                  <p className="eng__interest-text">{text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="eng__panel">
            <h3 className="eng__block-label">Technology stack</h3>
            <dl className="eng__stack">
              {stack.map(({ group, items }) => (
                <div key={group} className="eng__stack-row">
                  <dt className="eng__stack-group">{group}</dt>
                  <dd className="eng__stack-items">
                    <ul className="eng__tag-list" aria-label={`${group} technologies`}>
                      {items.map((item) => (
                        <li key={item} className="eng__tag">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="eng__block">
          <h3 className="eng__block-label">Development journey</h3>
          <ol className="eng__journey">
            {journey.map(({ stage, title, text }) => (
              <li key={stage} className="eng__stage">
                <span className="eng__mono-idx">{stage}</span>
                <h4 className="eng__stage-title">{title}</h4>
                <p className="eng__stage-text">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="eng__block">
          <h3 className="eng__block-label">Engineering principles</h3>
          <ol className="eng__principles">
            {principles.map(({ index, title, text }) => (
              <li key={index} className="eng__principle">
                <span className="eng__mono-idx">{index}</span>
                <h4 className="eng__principle-title">{title}</h4>
                <p className="eng__principle-text">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
