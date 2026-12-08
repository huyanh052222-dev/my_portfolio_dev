import { useEffect, useState } from 'react';
import { resolveProjectImage } from '../../services/screenshotClient';
import './ProjectCover.css';

const STATUS_LABELS = {
  processing: 'Capturing preview…',
  failed: 'Preview unavailable',
};

/**
 * 16:9 project cover with strict priority resolution and a neutral typographic
 * fallback when no image exists or when an image fails to load.
 */
export function ProjectCover({
  project,
  variant = 'card',
  resolvedImage = null,
  showStatus = false,
  className = '',
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  const resolved = resolvedImage || resolveProjectImage(project);
  const name = project?.title || project?.name || 'repository';
  const language = project?.language || null;
  const src = resolved?.src || null;

  useEffect(() => {
    setFailedSrc(null);
  }, [src]);

  const showImage = Boolean(src) && failedSrc !== src;
  const statusText =
    showStatus && resolved?.status ? STATUS_LABELS[resolved.status] : null;
  const altText =
    resolved?.source === 'automatic'
      ? `${name} live website preview`
      : `${name} project cover`;

  return (
    <div
      className={`project-cover project-cover--${variant} ${className}`.trim()}
    >
      {showImage ? (
        <img
          src={src}
          alt={altText}
          width="1280"
          height="720"
          className="project-cover__img"
          loading={variant === 'hero' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <div
          className="project-cover__fallback"
          role="img"
          aria-label={`${name} project preview placeholder`}
        >
          <span className="project-cover__name">{name}</span>
          {language && <span className="project-cover__lang">{language}</span>}
        </div>
      )}

      {statusText && (
        <span
          className={`project-cover__status project-cover__status--${resolved.status}`}
        >
          {statusText}
        </span>
      )}
    </div>
  );
}
