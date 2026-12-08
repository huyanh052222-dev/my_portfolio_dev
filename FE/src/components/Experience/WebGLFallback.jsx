import './WebGLFallback.css';

/**
 * Graceful non-WebGL architectural fallback preserving layout and readability.
 */
export function WebGLFallback() {
  return (
    <div className="webgl-fallback" aria-hidden="true">
      <div className="webgl-fallback__device">
        <div className="webgl-fallback__screen">
          <div className="webgl-fallback__chrome">
            <span />
            <span />
            <span />
            <small>devatlas — workspace</small>
          </div>
          <div className="webgl-fallback__code">
            <p>$ whoami</p>
            <p className="webgl-fallback__accent">Huy Anh — Software Engineer</p>
            <p>$ devatlas status</p>
            <p>109 public repositories indexed from GitHub</p>
          </div>
        </div>
        <div className="webgl-fallback__base" />
      </div>
    </div>
  );
}
