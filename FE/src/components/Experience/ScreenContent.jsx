import { TypingAnimation } from './TypingAnimation';
import { BrowserSimulation } from './BrowserSimulation';
import './ScreenContent.css';

/**
 * Coordinates the 3-stage interactive experience rendered inside the 3D MacBook display:
 *   0.00 -> 0.42 : Editor & terminal progressive typing
 *   0.42 -> 0.54 : Smooth launch transition into simulated browser
 *   0.54 -> 1.00 : Simulated website scrolling through multiple engineering sections
 */
export function ScreenContent({ progress = 0 }) {
  const typingProgress = Math.max(0, Math.min(1, progress / 0.44));
  const browserReveal = Math.max(0, Math.min(1, (progress - 0.42) / 0.14));
  const browserScroll = Math.max(0, Math.min(1, (progress - 0.52) / 0.48));

  return (
    <div className="mac-screen">
      {/* Top macOS-inspired dark status bar */}
      <div className="mac-screen__menubar">
        <div className="mac-screen__menu-left">
          <span className="mac-screen__brand">DevAtlas OS</span>
          <span>Workspace</span>
          <span>Terminal</span>
        </div>
        <div className="mac-screen__menu-right">
          <span>{browserReveal > 0.5 ? 'Browser · Preview' : 'Editor · zsh'}</span>
        </div>
      </div>

      {/* Stage 1: Terminal / Code Editor */}
      <div
        className="mac-screen__layer"
        style={{
          opacity: 1 - browserReveal * 0.85,
          transform: `scale(${1 - browserReveal * 0.03})`,
        }}
      >
        <TypingAnimation progress={typingProgress} />
      </div>

      {/* Stage 2 & 3: Simulated Browser Window */}
      {browserReveal > 0.01 && (
        <div
          className="mac-screen__layer mac-screen__layer--browser"
          style={{
            opacity: browserReveal,
            transform: `translate3d(0, ${Math.round((1 - browserReveal) * 28)}px, 0) scale(${0.96 + browserReveal * 0.04})`,
          }}
        >
          <BrowserSimulation scrollProgress={browserScroll} />
        </div>
      )}
    </div>
  );
}
