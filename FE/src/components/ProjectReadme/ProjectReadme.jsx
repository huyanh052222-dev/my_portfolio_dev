import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowUpRight, BookOpen, FileText } from 'lucide-react';
import { ErrorState } from '../ErrorState/ErrorState';
import './ProjectReadme.css';

function isSafeExternalUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function resolveRepoAssetUrl(src, owner, repo, branch = 'main') {
  if (!src) return null;
  const trimmed = src.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }
  const cleanPath = trimmed.replace(/^\.?\//, '');
  return `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${cleanPath}`;
}

function resolveRepoLinkUrl(href, owner, repo, branch = 'main') {
  if (!href) return null;
  const trimmed = href.trim();
  if (trimmed.startsWith('#')) return trimmed;
  if (/^mailto:/i.test(trimmed)) return trimmed;
  if (isSafeExternalUrl(trimmed)) return trimmed;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
  const cleanPath = trimmed.replace(/^\.?\//, '');
  return `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/blob/${encodeURIComponent(branch)}/${cleanPath}`;
}

export function ProjectReadme({
  owner,
  repo,
  defaultBranch = 'main',
  readme,
  loading,
  error,
  onRetry,
}) {
  const markdownComponents = useMemo(
    () => ({
      a({ href, children }) {
        const resolved = resolveRepoLinkUrl(href, owner, repo, defaultBranch);
        if (!resolved) {
          return <span>{children}</span>;
        }
        const isAnchor = resolved.startsWith('#');
        return (
          <a
            href={resolved}
            target={isAnchor ? undefined : '_blank'}
            rel={isAnchor ? undefined : 'noopener noreferrer'}
          >
            {children}
          </a>
        );
      },
      img({ src, alt }) {
        const resolved = resolveRepoAssetUrl(src, owner, repo, defaultBranch);
        if (!resolved) return null;
        return (
          <img
            src={resolved}
            alt={alt || ''}
            loading="lazy"
            className="readme-prose__img"
          />
        );
      },
      table({ children }) {
        return (
          <div className="readme-prose__table-wrap">
            <table>{children}</table>
          </div>
        );
      },
    }),
    [owner, repo, defaultBranch]
  );

  return (
    <section className="detail-panel" aria-labelledby="readme-heading">
      <header className="detail-panel__header">
        <div className="detail-panel__title-group">
          <BookOpen size={16} className="detail-panel__icon" aria-hidden="true" />
          <h2 id="readme-heading" className="detail-panel__title">
            {readme?.name || 'README'}
          </h2>
        </div>

        {readme?.htmlUrl && (
          <a
            href={readme.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="detail-panel__ext-link"
          >
            <span>Open on GitHub</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        )}
      </header>

      <div className="detail-panel__body">
        {loading && (
          <div className="readme-skeleton" aria-label="Loading README">
            <div className="readme-skeleton__line readme-skeleton__line--heading" />
            <div className="readme-skeleton__line" />
            <div className="readme-skeleton__line" />
            <div className="readme-skeleton__line readme-skeleton__line--short" />
          </div>
        )}

        {!loading && error && (
          <ErrorState error={error} onRetry={onRetry} compact />
        )}

        {!loading && !error && (!readme || !readme.exists) && (
          <div className="detail-empty">
            <FileText size={18} aria-hidden="true" />
            <div>
              <p className="detail-empty__title">No README available</p>
              <p className="detail-empty__desc">
                This repository does not currently include a README file on its
                default branch.
              </p>
            </div>
          </div>
        )}

        {!loading && !error && readme?.exists && (
          <div className="readme-prose">
            {/* react-markdown skips raw HTML by default, preventing untrusted HTML injection */}
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {readme.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </section>
  );
}
