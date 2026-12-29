import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Github, Menu, Moon, Sun, X } from 'lucide-react';
import { GITHUB_PROFILE_URL } from '../../services/githubService';
import './Navbar.css';

const THEME_STORAGE_KEY = 'devatlas:theme';

function getInitialTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage errors
    }
  }
  return 'light';
}

const NAV_LINKS = [
  { id: 'hero', label: 'Hero' },
  { id: 'about', label: 'About' },
  { id: 'production', label: 'Production' },
  { id: 'repositories', label: 'Repositories' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'contact', label: 'Contact' },
];

// Sections observed for the active indicator (featured counts toward Projects)
const OBSERVED = ['hero', 'about', 'production', 'repositories', 'engineering', 'contact'];
const SECTION_TO_LINK = {};

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [theme, setTheme] = useState(getInitialTheme);

  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#101010' : '#F4F2EC');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    if (!isHomePage) return undefined;

    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible.set(entry.target.id, entry.isIntersecting);
        });
        const current = OBSERVED.find((id) => visible.get(id));
        if (current) setActiveSection(SECTION_TO_LINK[current] || current);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    let frame = requestAnimationFrame(function attach() {
      const found = OBSERVED.map((id) => document.getElementById(id)).filter(
        Boolean
      );
      if (found.length === 0) {
        frame = requestAnimationFrame(attach);
        return;
      }
      found.forEach((el) => observer.observe(el));
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [isHomePage]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleSectionNavigate = (event, sectionId) => {
    event.preventDefault();
    setMenuOpen(false);

    if (isHomePage) {
      setActiveSection(sectionId);
      const target = document.getElementById(sectionId);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/', { state: { scrollTo: sectionId } });
    }
  };

  const renderLinks = (prefix, tabIndex) =>
    NAV_LINKS.map((item) => {
      const isActive = isHomePage && activeSection === item.id;
      return (
        <li key={item.id}>
          <a
            href={`/#${item.id}`}
            className={`${prefix} ${isActive ? `${prefix}--active` : ''}`}
            aria-current={isActive ? 'location' : undefined}
            tabIndex={tabIndex}
            onClick={(e) => handleSectionNavigate(e, item.id)}
          >
            {item.label}
          </a>
        </li>
      );
    });

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link
          to="/"
          state={{ scrollTo: 'hero' }}
          className="navbar__brand"
          aria-label="DevAtlas home"
          onClick={() => setMenuOpen(false)}
        >
          <span className="navbar__dot" aria-hidden="true" />
          <span className="navbar__wordmark">DEVATLAS</span>
          <span className="navbar__tag" aria-hidden="true">
            INDEX
          </span>
        </Link>

        <nav className="navbar__nav" aria-label="Primary">
          <ul className="navbar__links">{renderLinks('navbar__link')}</ul>
          <button
            type="button"
            className="navbar__theme-btn"
            aria-pressed={theme === 'dark'}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <Sun size={15} aria-hidden="true" />
            ) : (
              <Moon size={15} aria-hidden="true" />
            )}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="navbar__github"
          >
            <Github size={16} aria-hidden="true" />
            <span>GitHub</span>
          </a>
        </nav>

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <X size={20} aria-hidden="true" />
          ) : (
            <Menu size={20} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        id="mobile-navigation"
        className={`navbar__mobile ${menuOpen ? 'navbar__mobile--open' : ''}`}
        aria-label="Mobile"
        hidden={!menuOpen}
      >
        <div className="container">
          <ul className="navbar__mobile-links">
            {renderLinks('navbar__mobile-link')}
          </ul>
          <div className="navbar__mobile-actions">
            <button
              type="button"
              className="navbar__mobile-theme"
              aria-pressed={theme === 'dark'}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              onClick={toggleTheme}
            >
              {theme === 'dark' ? (
                <Sun size={15} aria-hidden="true" />
              ) : (
                <Moon size={15} aria-hidden="true" />
              )}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="navbar__mobile-github"
              onClick={() => setMenuOpen(false)}
            >
              <Github size={16} aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
