import { SITE_CONTENT } from '../../config/siteContent';
import { Garland } from '../Christmas/Garland';
import './EngineeringSection.css';

export function EngineeringSection() {
  const { intro, areas, stack, learningInterests } = SITE_CONTENT.engineering;

  return (
    <section
      id="engineering"
      className="section-band section-band--light eng"
      aria-labelledby="engineering-heading"
    >
      <Garland seed={4} />
      <div className="container">
        <header className="section-header">
          <span className="section-marker">04 / INDEX</span>
          <h2 id="engineering-heading" className="section-title--condensed">
            Engineering
          </h2>
          <p className="section-lead">{intro}</p>
        </header>

        <ol className="eng__areas" aria-label="Core engineering areas">
          {areas.map(({ index, title, text }) => (
            <li key={index} className="eng__area">
              <span className="eng__area-index">{index}</span>
              <h3 className="eng__area-title">{title}</h3>
              <p className="eng__area-text">{text}</p>
            </li>
          ))}
        </ol>

        <div className="eng__matrix-wrap">
          <div className="eng__matrix-col">
            <h3 className="eng__block-label">Technologies</h3>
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

          <div className="eng__matrix-col">
            <h3 className="eng__block-label">Learning Interests</h3>
            <ul className="eng__learning-list">
              {learningInterests.map((item, idx) => (
                <li key={item} className="eng__learning-item">
                  <span className="eng__learning-idx">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
