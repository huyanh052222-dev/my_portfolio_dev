import { Link } from 'react-router-dom';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <main id="main-content" className="notfound">
      <div className="container notfound__inner">
        <span className="section-marker">ERR / 404</span>
        <h1 className="notfound__title">Page not found</h1>
        <p className="notfound__text">
          This route is not part of the DevAtlas archive. The homepage indexes
          everything that is.
        </p>
        <div className="notfound__actions">
          <Link to="/" className="notfound__btn notfound__btn--primary">
            Back to homepage
          </Link>
          <a
            className="notfound__btn"
            href="https://github.com/huyanh052222-dev"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
      </div>
    </main>
  );
}
