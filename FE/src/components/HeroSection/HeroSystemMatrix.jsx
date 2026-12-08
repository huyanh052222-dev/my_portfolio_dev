import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PRODUCTIONS } from '../../config/productions';

const TABS = [
  { id: 'architecture', label: '01 Architecture' },
  { id: 'design', label: '02 Design' },
  { id: 'telemetry', label: '03 Telemetry' },
];

const ARCH_NODES = [
  {
    id: 'client',
    index: 'SYS.00',
    title: 'React 19 + Vite',
    subtitle: 'Static shell · 1240px 12-col',
    source: 'src/pages/HomePage.jsx',
    detail: 'Zero-WebGL entry bundle with semantic landmarks and diagonal CSS grid.',
    href: '#about',
    cta: 'View profile',
  },
  {
    id: 'production',
    index: 'SYS.01',
    title: 'Production Layer',
    subtitle: 'Curated builds · Manual order',
    source: 'src/config/productions.js',
    detail: 'Independent product metadata referencing GitHub repos by string.',
    href: '#production',
    cta: 'View production',
  },
  {
    id: 'repositories',
    index: 'SYS.02',
    title: 'GitHub Explorer',
    subtitle: 'Live sync · 10m cache · 15/batch',
    source: 'src/services/githubService.js',
    detail: 'Search, language filter, sort, and numbered pagination without extra fetches.',
    href: '#repositories',
    cta: 'Browse repositories',
  },
  {
    id: 'capture',
    index: 'SYS.03',
    title: 'Playwright Capture',
    subtitle: '1440×810 16:9 · SSRF guard',
    source: 'server/screenshotService.mjs',
    detail: 'Dev-only Node.js Chromium capture with DNS/IPv4/redirect validation.',
    href: '#engineering',
    cta: 'View engineering',
  },
];

const SWATCHES = [
  { name: 'Ink', hex: '#141715', dark: true },
  { name: 'Paper', hex: '#F5F6F2', dark: false },
  { name: 'Pine', hex: '#264A32', dark: true },
  { name: 'Oak', hex: '#B58238', dark: true },
];

export function HeroSystemMatrix({ profile, projects = [] }) {
  const [activeTab, setActiveTab] = useState('architecture');
  const [selectedNodeId, setSelectedNodeId] = useState('production');

  const selectedNode =
    ARCH_NODES.find((node) => node.id === selectedNodeId) || ARCH_NODES[1];

  const featuredCount = useMemo(
    () => PRODUCTIONS.filter((item) => item.featured !== false).length,
    []
  );

  const languageStats = useMemo(() => {
    if (!Array.isArray(projects) || projects.length === 0) return [];
    const counts = new Map();
    for (const repo of projects) {
      if (!repo?.language) continue;
      counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
    }
    const total = projects.length;
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / total) * 100),
      }));
  }, [projects]);

  const publicReposCount =
    projects.length > 0 ? projects.length : profile?.publicRepos ?? null;

  return (
    <div
      className="hero-matrix"
      role="region"
      aria-label="DevAtlas interactive system overview"
    >
      <div className="hero-matrix__topbar">
        <span className="hero-matrix__fig">FIG. 01 — DEVATLAS.SYS</span>
        <div className="hero-matrix__tabs" role="tablist" aria-label="System views">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`hero-matrix__tab${isActive ? ' is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="hero-matrix__stage">
        {activeTab === 'architecture' && (
          <div className="hero-matrix__arch" role="tabpanel" aria-label="Architecture diagram">
            <svg
              className="hero-matrix__wires"
              viewBox="0 0 600 92"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line x1="300" y1="8" x2="300" y2="44" className="hero-matrix__wire is-lit" />
              <line x1="100" y1="44" x2="500" y2="44" className="hero-matrix__wire" />
              <line
                x1="100"
                y1="44"
                x2="100"
                y2="86"
                className={`hero-matrix__wire${selectedNodeId === 'production' ? ' is-lit' : ''}`}
              />
              <line
                x1="300"
                y1="44"
                x2="300"
                y2="86"
                className={`hero-matrix__wire${selectedNodeId === 'repositories' ? ' is-lit' : ''}`}
              />
              <line
                x1="500"
                y1="44"
                x2="500"
                y2="86"
                className={`hero-matrix__wire${selectedNodeId === 'capture' ? ' is-lit' : ''}`}
              />
            </svg>

            <div className="hero-matrix__root-row">
              <button
                type="button"
                className={`hero-matrix__node hero-matrix__node--root${
                  selectedNodeId === 'client' ? ' is-selected' : ''
                }`}
                onClick={() => setSelectedNodeId('client')}
              >
                <span className="hero-matrix__node-id">{ARCH_NODES[0].index}</span>
                <span className="hero-matrix__node-title">{ARCH_NODES[0].title}</span>
                <span className="hero-matrix__node-sub">{ARCH_NODES[0].subtitle}</span>
              </button>
            </div>

            <div className="hero-matrix__branch-grid">
              {ARCH_NODES.slice(1).map((node) => {
                const isSelected = selectedNodeId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    className={`hero-matrix__node${isSelected ? ' is-selected' : ''}`}
                    onClick={() => setSelectedNodeId(node.id)}
                  >
                    <span className="hero-matrix__node-id">{node.index}</span>
                    <span className="hero-matrix__node-title">{node.title}</span>
                    <span className="hero-matrix__node-sub">{node.subtitle}</span>
                  </button>
                );
              })}
            </div>

            <div className="hero-matrix__inspector">
              <div className="hero-matrix__inspector-meta">
                <span className="hero-matrix__inspector-source">{selectedNode.source}</span>
                <p className="hero-matrix__inspector-detail">{selectedNode.detail}</p>
              </div>
              <a className="hero-matrix__inspector-link" href={selectedNode.href}>
                {selectedNode.cta}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {activeTab === 'design' && (
          <div className="hero-matrix__design" role="tabpanel" aria-label="Design system specimen">
            <div className="hero-matrix__specimen-row">
              <div className="hero-matrix__type-sample">
                <span className="hero-matrix__label">DISPLAY / PLUS JAKARTA SANS</span>
                <p className="hero-matrix__glyphs">Aa Bb 01</p>
                <p className="hero-matrix__type-meta">Weight 600–700 · Tracking −0.035em</p>
              </div>
              <div className="hero-matrix__grid-spec">
                <span className="hero-matrix__label">LAYOUT &amp; GRID</span>
                <dl className="hero-matrix__spec-dl">
                  <div>
                    <dt>Container</dt>
                    <dd>1240px / 12 col</dd>
                  </div>
                  <div>
                    <dt>Grid Cell</dt>
                    <dd>56 × 56px TL→BR</dd>
                  </div>
                  <div>
                    <dt>Media Ratio</dt>
                    <dd>16 : 9 Playwright</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="hero-matrix__swatches" aria-label="Color tokens">
              {SWATCHES.map((swatch) => (
                <div key={swatch.name} className="hero-matrix__swatch">
                  <span
                    className="hero-matrix__swatch-chip"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <span className="hero-matrix__swatch-name">{swatch.name}</span>
                  <span className="hero-matrix__swatch-hex">{swatch.hex}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'telemetry' && (
          <div className="hero-matrix__telemetry" role="tabpanel" aria-label="Live repository telemetry">
            <div className="hero-matrix__kpi-row">
              <div className="hero-matrix__kpi">
                <span className="hero-matrix__label">PRODUCTIONS</span>
                <span className="hero-matrix__kpi-val">{String(featuredCount).padStart(2, '0')}</span>
              </div>
              <div className="hero-matrix__kpi">
                <span className="hero-matrix__label">PUBLIC REPOS</span>
                <span className="hero-matrix__kpi-val">
                  {publicReposCount !== null ? publicReposCount : '—'}
                </span>
              </div>
              <div className="hero-matrix__kpi">
                <span className="hero-matrix__label">PAGE BATCH</span>
                <span className="hero-matrix__kpi-val">15</span>
              </div>
            </div>

            <div className="hero-matrix__langs">
              <span className="hero-matrix__label">TOP LANGUAGES (GITHUB SYNC)</span>
              {languageStats.length > 0 ? (
                <ul className="hero-matrix__lang-list">
                  {languageStats.map((lang) => (
                    <li key={lang.name} className="hero-matrix__lang-row">
                      <span className="hero-matrix__lang-name">{lang.name}</span>
                      <span className="hero-matrix__lang-track" aria-hidden="true">
                        <span
                          className="hero-matrix__lang-fill"
                          style={{ width: `${Math.max(lang.pct, 6)}%` }}
                        />
                      </span>
                      <span className="hero-matrix__lang-count">
                        {lang.count} ({lang.pct}%)
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="hero-matrix__lang-empty">
                  Live language breakdown appears once GitHub repositories load.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="hero-matrix__bottombar">
        <span className="hero-matrix__status">
          <span className="hero-matrix__dot" aria-hidden="true" />
          STATIC DOM · ZERO WEBGL OVERHEAD
        </span>
        <span className="hero-matrix__coords">
          @{profile?.login || 'huyanh052222-dev'}
        </span>
      </div>
    </div>
  );
}
