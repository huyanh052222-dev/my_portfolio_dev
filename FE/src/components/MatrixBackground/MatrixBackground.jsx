import './MatrixBackground.css';

export function MatrixBackground() {
  return (
    <div className="atlas-grid" aria-hidden="true">
      <div className="atlas-grid__lines" />
      <div className="atlas-grid__markers" />
      <div className="atlas-grid__mask" />
    </div>
  );
}
