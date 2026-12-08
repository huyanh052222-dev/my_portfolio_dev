import { useEffect, useMemo, useState } from 'react';
import { ProjectCard } from '../ProjectCard/ProjectCard';
import './RelatedProjects.css';

function shuffleCopy(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Selects 3 randomized projects excluding the current repository,
 * preferring projects with configured cover images first.
 * Re-runs selection only when the active project or repository pool changes.
 */
export function RelatedProjects({
  currentOwner,
  currentRepo,
  projects = [],
  count = 3,
}) {
  const candidates = useMemo(() => {
    const seen = new Set();
    const list = [];

    for (const repo of projects) {
      const sameProject =
        repo.owner?.toLowerCase() === currentOwner?.toLowerCase() &&
        repo.name?.toLowerCase() === currentRepo?.toLowerCase();

      if (!sameProject && !seen.has(repo.id)) {
        seen.add(repo.id);
        list.push(repo);
      }
    }

    return list;
  }, [projects, currentOwner, currentRepo]);

  const candidateSignature = useMemo(
    () => candidates.map((r) => r.id).join(','),
    [candidates]
  );

  const [selectedProjects, setSelectedProjects] = useState([]);

  useEffect(() => {
    if (candidates.length === 0) {
      setSelectedProjects([]);
      return;
    }

    const withCover = shuffleCopy(candidates.filter((r) => Boolean(r.coverImage)));
    const withoutCover = shuffleCopy(candidates.filter((r) => !r.coverImage));
    const ordered = [...withCover, ...withoutCover];

    setSelectedProjects(ordered.slice(0, Math.min(count, ordered.length)));
    // Intentionally keyed on current project and candidate pool signature so minor re-renders keep stable selection
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOwner, currentRepo, candidateSignature, count]);

  if (selectedProjects.length === 0) {
    return null;
  }

  return (
    <section
      className="related-projects"
      aria-labelledby="related-projects-heading"
    >
      <header className="section-heading-group">
        <h2 id="related-projects-heading" className="section-heading-title">
          More Projects to Explore
        </h2>
        <p className="section-heading-desc">
          Other public repositories from the collection worth inspecting next.
        </p>
      </header>

      <div className="project-grid">
        {selectedProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
