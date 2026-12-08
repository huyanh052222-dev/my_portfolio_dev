/**
 * Simulated in-laptop browser displaying an interactive DevAtlas website
 * that scrolls smoothly through multiple sections in sync with page scroll.
 */
export function BrowserSimulation({ scrollProgress = 0 }) {
  const clamped = Math.max(0, Math.min(1, scrollProgress));
  // Smooth scroll offset across the 3 simulated sections (total overflow ~540px)
  const translateY = Math.round(clamped * 540);

  return (
    <div className="screen-browser">
      <div className="screen-browser__bar">
        <div className="screen-browser__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="screen-browser__url">https://devatlas.local/projects</div>
        <div className="screen-browser__status">LIVE</div>
      </div>

      <div className="screen-browser__viewport">
        <div
          className="screen-browser__page"
          style={{ transform: `translate3d(0, -${translateY}px, 0)` }}
        >
          {/* Simulated Section 1: Hero & Metrics */}
          <div className="sim-section sim-hero">
            <span className="sim-tag">DevAtlas · Engineering Portfolio</span>
            <h4 className="sim-title">Building. Learning. Engineering.</h4>
            <p className="sim-copy">
              Live public repositories, technical experiments, and modular React
              systems indexed directly from GitHub.
            </p>
            <div className="sim-metrics">
              <div className="sim-metric">
                <strong>109</strong>
                <span>Public repos</span>
              </div>
              <div className="sim-metric">
                <strong>15/pg</strong>
                <span>Pagination</span>
              </div>
              <div className="sim-metric">
                <strong>60fps</strong>
                <span>WebGL + GSAP</span>
              </div>
            </div>
          </div>

          {/* Simulated Section 2: Code Architecture Preview */}
          <div className="sim-section sim-code-block">
            <div className="sim-section__head">
              <h5>State &amp; API Architecture</h5>
              <span>src/hooks/useProjects.js</span>
            </div>
            <pre className="sim-pre">
{`const [state, dispatch] = useReducer(projectReducer, initialState);

useEffect(() => {
  const controller = new AbortController();
  fetchUserRepos({ page: state.currentPage, perPage: 15, signal: controller.signal })
    .then((res) => dispatch({ type: 'FETCH_SUCCESS', payload: res }));
  return () => controller.abort();
}, [state.currentPage]);`}
            </pre>
          </div>

          {/* Simulated Section 3: Featured Project Cards */}
          <div className="sim-section sim-projects">
            <div className="sim-section__head">
              <h5>Featured Case Studies</h5>
              <span>3 selected</span>
            </div>
            <div className="sim-cards">
              <div className="sim-card">
                <div className="sim-card__top">
                  <strong>game-test</strong>
                  <span className="sim-lang">JavaScript</span>
                </div>
                <p>Interactive browser mechanics and state loop exploration.</p>
              </div>
              <div className="sim-card">
                <div className="sim-card__top">
                  <strong>07-react-lesson</strong>
                  <span className="sim-lang">React</span>
                </div>
                <p>Modular React hooks and component composition patterns.</p>
              </div>
              <div className="sim-card">
                <div className="sim-card__top">
                  <strong>SNMY</strong>
                  <span className="sim-lang">Web UI</span>
                </div>
                <p>Deployed frontend project with live preview integration.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle simulated scrollbar indicator */}
        <div className="screen-browser__track" aria-hidden="true">
          <div
            className="screen-browser__thumb"
            style={{ transform: `translate3d(0, ${Math.round(clamped * 280)}px, 0)` }}
          />
        </div>
      </div>
    </div>
  );
}
