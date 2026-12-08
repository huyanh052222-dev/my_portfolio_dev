import { StatCard } from '../StatCard/StatCard';
import './Statistics.css';

/** Quiet numeric summary from real GitHub data. */
export function Statistics({
  profile,
  statsLoading,
  loadedReposCount,
  totalLoadedStars,
  reposInitialLoading,
}) {
  const repos =
    profile?.publicRepos !== undefined ? profile.publicRepos : loadedReposCount;

  return (
    <section className="statistics" aria-label="GitHub summary">
      <div className="container">
        <dl className="statistics__row">
          <StatCard
            label="Public repositories"
            value={repos}
            isLoading={statsLoading && reposInitialLoading}
          />
          <StatCard
            label="Stars received"
            value={totalLoadedStars}
            isLoading={reposInitialLoading}
          />
          <StatCard
            label="Followers"
            value={profile?.followers}
            isLoading={statsLoading}
          />
        </dl>
      </div>
    </section>
  );
}
