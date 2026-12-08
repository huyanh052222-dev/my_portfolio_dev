import { memo } from 'react';
import { Link } from 'react-router-dom';
import {
  formatExactDate,
  formatNumber,
  formatUpdatedDate,
  getLanguageColor,
  getProjectDetailPath,
} from '../../utils/formatters';
import './ProjectCard.css';

function formatRowIndex(index) {
  if (!Number.isFinite(index) || index < 1) return '';
  return String(index).padStart(2, '0');
}

function ProjectCardComponent({ project, index }) {
  const {
    owner,
    name,
    description,
    language,
    topics = [],
    stars,
    forks,
    updatedAt,
    htmlUrl,
    isFork,
    isArchived,
  } = project;

  const visibleTopics = topics.slice(0, 3);
  const formattedIndex = formatRowIndex(index);

  return (
    <article className="repo-row">
      <span className="repo-row__index" aria-hidden="true">
        {formattedIndex}
      </span>

      <div className="repo-row__head">
        <h3 className="repo-row__title">
          <a
            className="repo-row__link"
            href={htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {name}
            <span className="sr-only"> (opens on GitHub in a new tab)</span>
          </a>
        </h3>
        {isFork && <span className="repo-row__badge">Fork</span>}
        {isArchived && <span className="repo-row__badge">Archived</span>}
      </div>

      <div className="repo-row__body">
        <p
          className={`repo-row__desc${description ? '' : ' repo-row__desc--empty'}`}
        >
          {description || 'No description provided.'}
        </p>

        {visibleTopics.length > 0 && (
          <ul className="repo-row__topics" aria-label="Topics">
            {visibleTopics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="repo-row__aside">
        <ul className="repo-row__meta">
          {language && (
            <li className="repo-row__lang">
              <span
                className="repo-row__dot"
                style={{ backgroundColor: getLanguageColor(language) }}
                aria-hidden="true"
              />
              {language}
            </li>
          )}
          <li className="repo-row__num">
            <span aria-hidden="true">★</span> {formatNumber(stars)}
            <span className="sr-only"> stars</span>
          </li>
          <li className="repo-row__num">
            <span aria-hidden="true">⑂</span> {formatNumber(forks)}
            <span className="sr-only"> forks</span>
          </li>
          <li className="repo-row__date">
            <time dateTime={updatedAt || undefined} title={formatExactDate(updatedAt)}>
              Updated {formatUpdatedDate(updatedAt)}
            </time>
          </li>
        </ul>

        <Link
          className="repo-row__details"
          to={getProjectDetailPath(owner, name)}
          aria-label={`Details for ${name}`}
        >
          Details
        </Link>
      </div>
    </article>
  );
}

export const ProjectCard = memo(ProjectCardComponent);
