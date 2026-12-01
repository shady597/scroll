interface PreloaderProps {
  progress: number;
  isReady: boolean;
}

export function Preloader({ progress, isReady }: PreloaderProps) {
  const pct = Math.min(100, Math.round(progress * 100));

  return (
    <div className={`preloader ${isReady ? 'preloader--hidden' : ''}`} aria-hidden={isReady}>
      <div className="preloader__inner">
        <span className="preloader__eyebrow">First-Person Spatial Study</span>
        <h2 className="preloader__title">Preparing Walkthrough</h2>
        <div className="preloader__track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="preloader__bar" style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
        </div>
        <div className="preloader__meta">
          <span>Buffering sequence frames</span>
          <span>{pct}%</span>
        </div>
      </div>
    </div>
  );
}
