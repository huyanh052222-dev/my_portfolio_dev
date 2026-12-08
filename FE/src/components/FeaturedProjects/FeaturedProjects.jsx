import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { ProjectCover } from '../ProjectCover/ProjectCover';
import { ProjectImageManager } from '../ProjectImageManager/ProjectImageManager';
import { getProjectDetailPath } from '../../utils/formatters';
import './FeaturedProjects.css';

function FeaturedItem({ project, lead, onManage }) {
  const detailPath = getProjectDetailPath(project.owner, project.name);
  const title = project.title || project.name;

  return (
    <article className={`featured-item${lead ? ' featured-item--lead' : ''}`}>
      <Link
        to={detailPath}
        className="featured-item__media"
        tabIndex={-1}
        aria-hidden="true"
      >
        <ProjectCover
          project={project}
          resolvedImage={project.resolvedImage}
          variant="featured"
          showStatus
        />
      </Link>

      <div className="featured-item__body">
        {project.category && (
          <p className="featured-item__category">{project.category}</p>
        )}
        <h3 className="featured-item__title">
          <Link to={detailPath}>{title}</Link>
        </h3>
        {project.description && (
          <p className="featured-item__desc">{project.description}</p>
        )}

        {project.stack?.length > 0 && (
          <ul className="featured-item__stack" aria-label="Technology stack">
            {project.stack.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}

        <div className="featured-item__actions">
          {project.liveUrl && (
            <a
              className="featured-btn featured-btn--primary"
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Live demo <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
          <a
            className="featured-btn"
            href={project.githubUrl || project.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="featured-manage-btn"
            onClick={() => onManage(project)}
            aria-label={`Manage preview image for ${title}`}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            Manage preview
          </button>
        </div>
      </div>
    </article>
  );
}

export function FeaturedProjects({ projects = [], loading = false }) {
  const [managedKey, setManagedKey] = useState(null);
  const items = Array.isArray(projects) ? projects.slice(0, 3) : [];
  const managedProject = managedKey
    ? items.find((p) => `${p.owner}/${p.name}` === managedKey) || null
    : null;

  return (
    <section
      id="featured"
      className="section-band featured-section"
      aria-labelledby="featured-heading"
    >
      <div className="container">
        <header className="featured-header">
          <h2 id="featured-heading" className="section-heading-title">
            Featured projects
          </h2>
          <p className="featured-header__desc">
            A short selection of repositories from GitHub.
          </p>
        </header>

        {loading ? (
          <div
            className="featured-skeleton"
            role="status"
            aria-label="Loading featured projects"
          >
            <div className="featured-skeleton__item featured-skeleton__item--lead" />
            <div className="featured-skeleton__item" />
            <div className="featured-skeleton__item" />
          </div>
        ) : items.length === 0 ? (
          <p className="featured-empty">
            No featured projects are available right now. They will appear here
            once the configured repositories can be loaded.
          </p>
        ) : (
          <div className="featured-grid">
            {items.map((project, index) => (
              <FeaturedItem
                key={`${project.owner}/${project.name}`}
                project={project}
                lead={index === 0}
                onManage={(item) => setManagedKey(`${item.owner}/${item.name}`)}
              />
            ))}
          </div>
        )}
      </div>

      {managedProject && (
        <ProjectImageManager
          project={managedProject}
          onClose={() => setManagedKey(null)}
        />
      )}
    </section>
  );
}
