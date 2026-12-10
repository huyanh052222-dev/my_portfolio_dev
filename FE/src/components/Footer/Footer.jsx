import { Facebook, Github } from 'lucide-react';
import { SITE_CONTENT } from '../../config/siteContent';
import { Garland } from '../Christmas/Garland';
import './Footer.css';

function ZaloIcon() {
  return (
    <svg
      width="20"
      height="20"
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
  github: <Github size={20} aria-hidden="true" />,
  facebook: <Facebook size={20} aria-hidden="true" />,
  zalo: <ZaloIcon />,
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
    <footer
      id="contact"
      className="section-band section-band--dark footer"
      aria-labelledby="contact-heading"
    >
      <Garland seed={5} />
      <div className="container footer__grid">
        <div className="footer__header">
          <span className="section-marker">05 / CONTACT</span>
          <h2 id="contact-heading" className="footer__display-title">
            Contact
          </h2>
          <p className="footer__intro">Reach me on any of these channels.</p>
        </div>

        <address className="footer__links">
          <ul>
            {contact.links.map(({ id, label, href }, idx) => (
              <li key={id}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (opens in a new tab)`}
                >
                  <span className="footer__link-left">
                    <span className="footer__link-idx">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="footer__link-icon">{ICONS[id]}</span>
                    <span className="footer__link-name">{label}</span>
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
                  <span className="footer__link-left">
                    <span className="footer__link-name">LinkedIn</span>
                  </span>
                  <span className="footer__link-meta">Open</span>
                </a>
              </li>
            )}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`}>
                  <span className="footer__link-left">
                    <span className="footer__link-name">{contact.email}</span>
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
