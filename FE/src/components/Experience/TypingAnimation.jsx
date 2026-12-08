import { useMemo } from 'react';

const SCRIPT_LINES = [
  { type: 'cmd', text: '$ whoami' },
  { type: 'out', text: 'Huy Anh — Software Engineer (@huyanh052222-dev)' },
  { type: 'cmd', text: '$ cat engineer.config.js' },
  { type: 'code', text: 'export const engineer = {' },
  { type: 'code', text: '  focus: ["React", "JavaScript ES6+", "UI Systems"],' },
  { type: 'code', text: '  workflow: "Clean architecture · Real GitHub data",' },
  { type: 'code', text: '  status: "Building & shipping in public",' },
  { type: 'code', text: '};' },
  { type: 'cmd', text: '$ npm run dev -- --open' },
  { type: 'ok', text: 'VITE v6.4  ready in 78 ms  ->  https://devatlas.local' },
];

const TOTAL_CHARS = SCRIPT_LINES.reduce(
  (sum, line) => sum + line.text.length + 2,
  0
);

/**
 * Scroll-driven, fully reversible character-by-character typing simulation.
 */
export function TypingAnimation({ progress = 0 }) {
  const clamped = Math.max(0, Math.min(1, progress));

  const renderedLines = useMemo(() => {
    let remaining = Math.floor(clamped * TOTAL_CHARS);
    const out = [];

    for (let i = 0; i < SCRIPT_LINES.length; i += 1) {
      if (remaining <= 0) break;
      const line = SCRIPT_LINES[i];
      const visibleCount = Math.min(line.text.length, remaining);
      out.push({
        ...line,
        visibleText: line.text.slice(0, visibleCount),
        isComplete: visibleCount === line.text.length,
      });
      remaining -= line.text.length + 2;
    }

    return out;
  }, [clamped]);

  return (
    <div className="screen-editor">
      <div className="screen-editor__sidebar" aria-hidden="true">
        <span className="screen-editor__dir">DEVATLAS</span>
        <span className="screen-editor__file screen-editor__file--active">
          engineer.config.js
        </span>
        <span className="screen-editor__file">githubService.js</span>
        <span className="screen-editor__file">projectReducer.js</span>
        <span className="screen-editor__file">ProjectDetailPage.jsx</span>
      </div>

      <div className="screen-editor__terminal">
        <div className="screen-editor__tabs">
          <span className="screen-editor__tab screen-editor__tab--active">
            terminal — zsh
          </span>
          <span className="screen-editor__tab">output</span>
        </div>

        <div className="screen-editor__body">
          {renderedLines.length === 0 ? (
            <div className="screen-line screen-line--cmd">
              <span>$ </span>
              <span className="screen-caret" />
            </div>
          ) : (
            renderedLines.map((line, index) => {
              const isLast = index === renderedLines.length - 1;
              return (
                <div
                  key={index}
                  className={`screen-line screen-line--${line.type}`}
                >
                  <span>{line.visibleText}</span>
                  {isLast && clamped < 0.99 && <span className="screen-caret" />}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
