import { createContext, useContext } from 'react';
import { useProjects } from '../hooks/useProjects';
import { useGitHubStats } from '../hooks/useGitHubStats';

const ProjectsContext = createContext(null);

/**
 * Preserves repository pagination, search/filter/sort browsing context,
 * and GitHub profile stats across homepage and project detail route transitions.
 */
export function ProjectsProvider({ children }) {
  const projectsState = useProjects();
  const statsState = useGitHubStats();

  return (
    <ProjectsContext.Provider value={{ projectsState, statsState }}>
      {children}
    </ProjectsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProjectsContext() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error('useProjectsContext must be used inside ProjectsProvider');
  }
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOptionalProjectsContext() {
  return useContext(ProjectsContext);
}
