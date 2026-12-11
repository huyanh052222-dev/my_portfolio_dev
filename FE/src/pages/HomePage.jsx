import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection/HeroSection';
import { AboutSection } from '../components/AboutSection/AboutSection';
import { ProductionSection } from '../components/ProductionSection/ProductionSection';
import { ProjectSection } from '../components/ProjectSection/ProjectSection';
import { EngineeringSection } from '../components/EngineeringSection/EngineeringSection';
import { Footer } from '../components/Footer/Footer';
import { useProjectsContext } from '../context/ProjectsContext';

export function HomePage() {
  const { projectsState, statsState } = useProjectsContext();

  const location = useLocation();
  const navigate = useNavigate();

  // Programmatic scroll requests (navbar from detail route, back links) and hashes
  useEffect(() => {
    const targetId =
      location.state?.scrollTo ||
      (location.hash ? location.hash.replace(/^#/, '') : null);

    if (!targetId) return undefined;

    const frameId = requestAnimationFrame(() => {
      const aliases = { home: 'hero', projects: 'repositories', featured: 'production' };
      const id = aliases[targetId] || targetId;
      const el = document.getElementById(id);
      if (el) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      } else if (targetId === 'home') {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }

      if (location.state?.scrollTo) {
        navigate(location.pathname, { replace: true, state: null });
      }
    });

    return () => cancelAnimationFrame(frameId);
  }, [location.state, location.hash, location.pathname, navigate]);

  return (
    <>
      <main id="main-content" className="app-main">
        <HeroSection
          profile={statsState.profile}
          projects={projectsState.projects}
        />
        <AboutSection
          profile={statsState.profile}
          projects={projectsState.projects}
          availableLanguages={projectsState.availableLanguages}
          isLoading={projectsState.isInitialLoading}
        />
        <ProductionSection />
        <ProjectSection
          projects={projectsState.projects}
          visibleProjects={projectsState.visibleProjects}
          availableLanguages={projectsState.availableLanguages}
          searchQuery={projectsState.searchQuery}
          selectedLanguage={projectsState.selectedLanguage}
          sortBy={projectsState.sortBy}
          hasMore={projectsState.hasMore}
          error={projectsState.error}
          hasActiveFilters={projectsState.hasActiveFilters}
          isInitialLoading={projectsState.isInitialLoading}
          isLoadingMore={projectsState.isLoadingMore}
          onSearchChange={projectsState.setSearchQuery}
          onLanguageChange={projectsState.setSelectedLanguage}
          onSortChange={projectsState.setSortBy}
          onLoadMore={projectsState.loadMore}
          onRetry={projectsState.retry}
          onClearFilters={projectsState.clearFilters}
        />
        <EngineeringSection
          profile={statsState.profile}
          projects={projectsState.projects}
          availableLanguages={projectsState.availableLanguages}
        />
      </main>
      <Footer />
    </>
  );
}
