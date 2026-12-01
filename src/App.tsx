import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import framesManifest from './data/framesManifest.json';
import { STORY_BEATS } from './data/storyBeats';
import { useFrameSequence } from './hooks/useFrameSequence';
import { ScrollCanvas, type ScrollCanvasHandle } from './components/ScrollCanvas';
import { StoryOverlay } from './components/StoryOverlay';
import { Preloader } from './components/Preloader';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = framesManifest.frameCount;
const WALKTHROUGH_SCROLL_DISTANCE = 5400;

function formatFrameUrl(index: number): string {
  const padded = String(index + 1).padStart(4, '0');
  return `/frames/frame-${padded}.webp`;
}

export function App() {
  const stageRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<ScrollCanvasHandle | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const currentFrameRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(0);

  const getFrameUrl = useMemo(() => formatFrameUrl, []);

  const { loadedCount, progress: bufferProgress, isReady, getBestFrame } = useFrameSequence({
    frameCount: TOTAL_FRAMES,
    getFrameUrl,
    readyThreshold: 0.2,
  });

  // Paint frame 0 immediately when available, and refresh current frame as higher-res/exact frames arrive
  useEffect(() => {
    canvasRef.current?.renderFrame(currentFrameRef.current);
  }, [loadedCount, isReady]);

  // Lenis smooth scroll + GSAP ScrollTrigger canvas frame scrubbing
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', ScrollTrigger.update);

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (!stageRef.current) return;

      const playhead = { frame: 0 };

      const st = ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top top',
        end: `+=${WALKTHROUGH_SCROLL_DISTANCE}`,
        pin: true,
        scrub: prefersReducedMotion ? false : 0.35,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          const targetFrame = Math.min(
            TOTAL_FRAMES - 1,
            Math.max(0, Math.round(p * (TOTAL_FRAMES - 1)))
          );

          playhead.frame = targetFrame;
          if (currentFrameRef.current !== targetFrame) {
            currentFrameRef.current = targetFrame;
            canvasRef.current?.renderFrame(targetFrame);
            setCurrentFrame(targetFrame);
          }

          setScrollProgress((prev) => (Math.abs(prev - p) > 0.0008 ? p : prev));
        },
      });

      scrollTriggerRef.current = st;
    }, stageRef);

    return () => {
      ctx.revert();
      scrollTriggerRef.current = null;
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  const handleJumpToProgress = useCallback((targetProgress: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const clamped = Math.max(0, Math.min(1, targetProgress));
    const targetScrollY = st.start + (st.end - st.start) * clamped;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetScrollY, { duration: 1.4 });
    } else {
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    }
  }, []);

  return (
    <main className="app-shell">
      <Preloader progress={bufferProgress} isReady={isReady} />

      {/* Pinned 100vh canvas walkthrough stage */}
      <section ref={stageRef} className="walkthrough-stage" aria-label="House walkthrough">
        <ScrollCanvas
          ref={canvasRef}
          getBestFrame={getBestFrame}
          currentFrameRef={currentFrameRef}
        />
        <StoryOverlay
          scrollProgress={scrollProgress}
          currentFrame={currentFrame}
          totalFrames={TOTAL_FRAMES}
          bufferProgress={bufferProgress}
          onJumpToProgress={handleJumpToProgress}
        />
      </section>

      {/* Post-walkthrough architectural index */}
      <section className="outro-section" aria-label="Walkthrough summary">
        <div className="outro-inner">
          <span className="outro-eyebrow">End of Walkthrough</span>
          <h2 className="outro-title">Spatial Sequence Index</h2>
          <p className="outro-lead">
            Placeholder summary: Select any chapter below to return directly to that moment inside the residence, or adjust story beat copy in{' '}
            <code>src/data/storyBeats.ts</code>.
          </p>

          <div className="outro-grid">
            {STORY_BEATS.map((beat) => (
              <button
                key={beat.id}
                type="button"
                className="outro-card"
                onClick={() => handleJumpToProgress((beat.start + beat.end) * 0.5)}
              >
                <div className="outro-card__top">
                  <span className="outro-card__num">{beat.chapter}</span>
                  <span className="outro-card__meta">{beat.metaValue}</span>
                </div>
                <h3 className="outro-card__title">{beat.label}</h3>
                <p className="outro-card__desc">{beat.title}</p>
                <span className="outro-card__action">Jump to section →</span>
              </button>
            ))}
          </div>

          <div className="outro-footer">
            <button
              type="button"
              className="outro-replay"
              onClick={() => handleJumpToProgress(0)}
            >
              Return to Entrance
            </button>
            <span className="outro-stats">
              {TOTAL_FRAMES} WebP frames · {framesManifest.fps} fps · {framesManifest.durationSeconds}s source film
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
