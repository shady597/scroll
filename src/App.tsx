import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import framesManifest from './data/framesManifest.json';
import { LISTING } from './data/listing';
import { useFrameSequence } from './hooks/useFrameSequence';
import { ScrollCanvas, type ScrollCanvasHandle } from './components/ScrollCanvas';
import { StoryOverlay } from './components/StoryOverlay';
import { Preloader } from './components/Preloader';
import { ListingBar } from './components/ListingBar';
import { PropertyDetails } from './components/PropertyDetails';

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
  const isPausedRef = useRef(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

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
          // When paused the film holds its frame; scrolling still works and
          // resuming simply continues from wherever the visitor left off.
          if (isPausedRef.current) return;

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

  const scrollToElement = useCallback((id: string, duration = 1.2) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { duration });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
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

  // Dragging the progress bar jumps instantly (immediate: true) so the frame
  // tracks the pointer instead of easing behind it.
  const handleScrubTo = useCallback((targetProgress: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;

    if (isPausedRef.current) {
      isPausedRef.current = false;
      setIsPaused(false);
    }

    const clamped = Math.max(0, Math.min(1, targetProgress));
    const targetScrollY = st.start + (st.end - st.start) * clamped;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetScrollY, { immediate: true });
    } else {
      window.scrollTo({ top: targetScrollY });
    }
  }, []);

  const handleTogglePause = useCallback(() => {
    const next = !isPausedRef.current;
    isPausedRef.current = next;
    setIsPaused(next);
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
          isPaused={isPaused}
          onJumpToProgress={handleJumpToProgress}
          onScrubTo={handleScrubTo}
          onTogglePause={handleTogglePause}
          onSkipTour={() => scrollToElement('property-details')}
        />
      </section>

      {/* Static listing details — independent of the scroll film */}
      <PropertyDetails listing={LISTING} onJumpToProgress={handleJumpToProgress} />

      <ListingBar
        listing={LISTING}
        visible={isReady}
        onViewDetails={() => scrollToElement('property-details')}
        onBookViewing={() => scrollToElement('enquire')}
      />
    </main>
  );
}

export default App;
