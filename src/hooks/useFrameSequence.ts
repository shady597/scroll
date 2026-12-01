import { useCallback, useEffect, useRef, useState } from 'react';

interface UseFrameSequenceOptions {
  frameCount: number;
  getFrameUrl: (index: number) => string;
  /** Minimum ratio (0..1) of frames loaded before marking initial ready */
  readyThreshold?: number;
}

interface UseFrameSequenceResult {
  framesRef: React.MutableRefObject<(HTMLImageElement | null)[]>;
  loadedCount: number;
  progress: number;
  isReady: boolean;
  getBestFrame: (targetIndex: number) => HTMLImageElement | null;
}

/**
 * Progressively loads an image sequence, prioritizing frame 0 and evenly
 * spaced anchor frames first so early scrubbing always has crisp fallbacks.
 */
export function useFrameSequence({
  frameCount,
  getFrameUrl,
  readyThreshold = 0.18,
}: UseFrameSequenceOptions): UseFrameSequenceResult {
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: frameCount }, () => null)
  );
  const [loadedCount, setLoadedCount] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (frameCount <= 0) {
      setIsReady(true);
      return;
    }

    let cancelled = false;
    framesRef.current = Array.from({ length: frameCount }, () => null);
    setLoadedCount(0);
    setIsReady(false);

    // Build prioritized load order: frame 0, every 8th anchor frame, then fill in gaps
    const order: number[] = [];
    const seen = new Set<number>();

    const pushIndex = (idx: number) => {
      if (idx >= 0 && idx < frameCount && !seen.has(idx)) {
        seen.add(idx);
        order.push(idx);
      }
    };

    pushIndex(0);
    for (let i = 0; i < frameCount; i += 8) pushIndex(i);
    for (let i = 0; i < Math.min(24, frameCount); i++) pushIndex(i);
    for (let i = 0; i < frameCount; i++) pushIndex(i);

    let completed = 0;
    let cursor = 0;
    const concurrency = 8;
    const minFramesForReady = Math.min(frameCount, Math.max(12, Math.ceil(frameCount * readyThreshold)));

    const loadNext = () => {
      if (cancelled || cursor >= order.length) return;
      const frameIndex = order[cursor++];
      const img = new Image();
      img.decoding = 'async';

      const finish = (success: boolean) => {
        if (cancelled) return;
        if (success) {
          framesRef.current[frameIndex] = img;
        }
        completed += 1;
        setLoadedCount(completed);

        if (framesRef.current[0] && completed >= minFramesForReady) {
          setIsReady(true);
        } else if (completed >= frameCount) {
          setIsReady(true);
        }

        loadNext();
      };

      img.onload = () => finish(true);
      img.onerror = () => finish(false);
      img.src = getFrameUrl(frameIndex);
    };

    for (let w = 0; w < Math.min(concurrency, order.length); w++) {
      loadNext();
    }

    return () => {
      cancelled = true;
    };
  }, [frameCount, getFrameUrl, readyThreshold]);

  const getBestFrame = useCallback(
    (targetIndex: number): HTMLImageElement | null => {
      const clamped = Math.max(0, Math.min(frameCount - 1, Math.round(targetIndex)));
      const direct = framesRef.current[clamped];
      if (direct) return direct;

      // Search outward for nearest loaded frame so scrubbing never flashes blank
      for (let offset = 1; offset < frameCount; offset++) {
        const prev = clamped - offset;
        if (prev >= 0 && framesRef.current[prev]) return framesRef.current[prev];
        const next = clamped + offset;
        if (next < frameCount && framesRef.current[next]) return framesRef.current[next];
      }
      return null;
    },
    [frameCount]
  );

  return {
    framesRef,
    loadedCount,
    progress: frameCount > 0 ? loadedCount / frameCount : 1,
    isReady,
    getBestFrame,
  };
}
