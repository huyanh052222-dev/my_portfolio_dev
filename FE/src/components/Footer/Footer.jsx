import { Facebook, Github } from 'lucide-react';
import { SITE_CONTENT } from '../../config/siteContent';
import './Footer.css';

function ZaloIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 5h16v11H11l-4 3.5V16H4z" />
    </svg>
  );
}

const ICONS = {
  facebook: <Facebook size={18} aria-hidden="true" />,
  zalo: <ZaloIcon />,
  github: <Github size={18} aria-hidden="true" />,
};

export function Footer() {
  const year = new Date().getFullYear();
  const { profile, contact, builtWith } = SITE_CONTENT;

  const handleTop = (event) => {
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <footer id="contact" className="footer" aria-labelledby="contact-heading">
      <div className="container footer__grid">
        <div className="footer__header">
          <span className="section-index">05 / CONTACT</span>
          <h2 id="contact-heading" className="section-title">
            Contact
          </h2>
          <p className="footer__intro">Reach me on any of these channels.</p>
        </div>

        <address className="footer__links">
          <ul>
            {contact.links.map(({ id, label, href }) => (
              <li key={id}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (opens in a new tab)`}
                >
                  <span className="footer__link-label">
                    {ICONS[id]}
                    <span>{label}</span>
                  </span>
                  <span className="footer__link-meta">Open</span>
                </a>
              </li>
            ))}
            {contact.linkedin && (
              <li>
                <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn (opens in a new tab)"
                >
                  <span className="footer__link-label">
                    <span>LinkedIn</span>
                  </span>
                  <span className="footer__link-meta">Open</span>
                </a>
              </li>
            )}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`}>
                  <span className="footer__link-label">
                    <span>{contact.email}</span>
                  </span>
                  <span className="footer__link-meta">Email</span>
                </a>
              </li>
            )}
          </ul>
        </address>
      </div>

      <div className="container footer__base">
        <p>
          © {year} {profile.name}. {builtWith}
        </p>
        <a href="#top" className="footer__top" onClick={handleTop}>
          Back to top
        </a>
      </div>
    </footer>
  );
}
