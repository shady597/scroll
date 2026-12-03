import { STORY_BEATS, type StoryBeat } from '../data/storyBeats';

interface StoryOverlayProps {
  scrollProgress: number;
  currentFrame: number;
  totalFrames: number;
  bufferProgress: number;
  isPaused: boolean;
  onJumpToProgress: (progress: number) => void;
  onScrubTo: (progress: number) => void;
  onTogglePause: () => void;
  onSkipTour: () => void;
}

function getBeatVisibility(beat: StoryBeat, progress: number): number {
  const fadeMargin = 0.035;
  if (progress < beat.start - fadeMargin || progress > beat.end + fadeMargin) return 0;
  if (progress < beat.start) {
    return (progress - (beat.start - fadeMargin)) / fadeMargin;
  }
  if (progress > beat.end) {
    return 1 - (progress - beat.end) / fadeMargin;
  }
  return 1;
}

export function StoryOverlay({
  scrollProgress,
  currentFrame,
  totalFrames,
  bufferProgress,
  isPaused,
  onJumpToProgress,
  onScrubTo,
  onTogglePause,
  onSkipTour,
}: StoryOverlayProps) {
  const activeBeat =
    STORY_BEATS.find(
      (beat) => scrollProgress >= beat.start - 0.025 && scrollProgress <= beat.end + 0.025
    ) ?? null;

  const bufferPct = Math.round(bufferProgress * 100);
  const introOpacity = Math.max(0, Math.min(1, 1 - scrollProgress / 0.055));
  const progressPct = Math.max(0, Math.min(1, scrollProgress)) * 100;

  return (
    <div className="story-overlay">
      <div className="story-vignette" />

      {/* Top minimal architectural HUD */}
      <header className="hud-top">
        <div className="hud-brand">
          <span className="hud-brand__dot" />
          <span className="hud-brand__name">Residence 01 — Walkthrough</span>
        </div>
        <div className="hud-status">
          {bufferPct < 100 && (
            <span className="hud-pill">Streaming frames {bufferPct}%</span>
          )}
          <span className="hud-counter">
            {String(currentFrame + 1).padStart(3, '0')} / {String(totalFrames).padStart(3, '0')}
          </span>
          <button
            type="button"
            className={`hud-pause ${isPaused ? 'hud-pause--active' : ''}`}
            onClick={onTogglePause}
            aria-pressed={isPaused}
            aria-label={isPaused ? 'Resume walkthrough' : 'Pause walkthrough'}
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
        </div>
      </header>

      {/* Opening hero title over frame 0 that dissolves as you enter */}
      <div
        className="intro-hero"
        style={{
          opacity: introOpacity,
          transform: `translate3d(0, ${(1 - introOpacity) * -28}px, 0)`,
          pointerEvents: introOpacity > 0.1 ? 'auto' : 'none',
        }}
        aria-hidden={introOpacity <= 0.05}
      >
        <span className="intro-hero__eyebrow">First-Person Architectural Film</span>
        <h1 className="intro-hero__title">
          Inside the <em>Residence</em>
        </h1>
        <p className="intro-hero__subtitle">
          A continuous scroll-driven spatial walkthrough from approach to inner sanctuary.
        </p>
        <button
          type="button"
          className="intro-hero__cta"
          onClick={() => onJumpToProgress(0.1)}
        >
          <span>Scroll to Enter</span>
          <span className="intro-hero__arrow" aria-hidden="true">↓</span>
        </button>
        <button type="button" className="intro-hero__skip" onClick={onSkipTour}>
          Skip the animation · view full details
        </button>
      </div>

      {/* Active Story Beat Cards — anchored to the screen edges, never centre */}
      <div className="beats-stage">
        {STORY_BEATS.map((beat) => {
          const visibility = Math.max(0, Math.min(1, getBeatVisibility(beat, scrollProgress)));
          const isVisible = visibility > 0.01;
          const translateY = (1 - visibility) * 24;

          return (
            <article
              key={beat.id}
              className={`beat-card beat-card--${beat.align}`}
              style={{
                opacity: visibility,
                transform: `translate3d(0, ${translateY}px, 0)`,
                pointerEvents: isVisible ? 'auto' : 'none',
              }}
              aria-hidden={!isVisible}
            >
              <div className="beat-card__eyebrow">
                <span className="beat-card__chapter">{beat.chapter}</span>
                <span className="beat-card__divider" />
                <span className="beat-card__label">{beat.label}</span>
              </div>
              <h2 className="beat-card__title">{beat.title}</h2>
              <p className="beat-card__description">{beat.description}</p>
              <div className="beat-card__meta">
                <span className="beat-card__meta-label">{beat.metaLabel}</span>
                <span className="beat-card__meta-value">{beat.metaValue}</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Right-side clickable chapter rail */}
      <nav className="chapter-rail" aria-label="Walkthrough sections">
        {STORY_BEATS.map((beat) => {
          const isActive = activeBeat?.id === beat.id;
          const midPoint = (beat.start + beat.end) * 0.5;
          return (
            <button
              key={beat.id}
              type="button"
              className={`chapter-rail__item ${isActive ? 'chapter-rail__item--active' : ''}`}
              onClick={() => onJumpToProgress(midPoint)}
              title={`Jump to ${beat.label}`}
            >
              <span className="chapter-rail__text">{beat.label}</span>
              <span className="chapter-rail__tick" />
            </button>
          );
        })}
      </nav>

      {/* Bottom scrub progress + pause state */}
      <footer className="hud-bottom">
        <div className="progress-track">
          <span
            className="progress-track__fill"
            style={{ transform: `translateY(-50%) scaleX(${Math.max(0, Math.min(1, scrollProgress))})` }}
            aria-hidden="true"
          />
          <input
            type="range"
            min={0}
            max={1000}
            step={1}
            value={Math.round(Math.max(0, Math.min(1, scrollProgress)) * 1000)}
            onChange={(event) => onScrubTo(Number(event.target.value) / 1000)}
            className="progress-range"
            aria-label="Walkthrough progress"
            aria-valuetext={`${Math.round(progressPct)} percent`}
          />
        </div>
        <div className="hud-bottom__row">
          <span>{isPaused ? 'Paused — drag the bar or resume' : 'Scroll or drag to move through the residence'}</span>
          <span>{Math.round(scrollProgress * 100)}%</span>
        </div>
      </footer>
    </div>
  );
}
