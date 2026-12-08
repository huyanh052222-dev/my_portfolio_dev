import { useNavigate } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import './ExploreMore.css';

export function ExploreMore({ totalReposCount }) {
  const navigate = useNavigate();

  const handleExploreMore = () => {
    navigate('/', { state: { scrollTo: 'projects' } });
  };

  return (
    <section className="explore-more" aria-labelledby="explore-more-heading">
      <div className="explore-more__inner">
        <div className="explore-more__copy">
          <div className="explore-more__icon" aria-hidden="true">
            <Layers size={18} />
          </div>
          <div>
            <h2 id="explore-more-heading" className="explore-more__title">
              Explore More Projects
            </h2>
            <p className="explore-more__desc">
              Return to the full repository catalog
              {totalReposCount > 0 ? ` (${totalReposCount} indexed)` : ''} to
              search, filter by language, and sort across all public work.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="explore-more__btn"
          onClick={handleExploreMore}
        >
          <span>Explore More Projects</span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
