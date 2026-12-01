import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';

export interface ScrollCanvasHandle {
  renderFrame: (frameIndex: number) => void;
}

interface ScrollCanvasProps {
  getBestFrame: (index: number) => HTMLImageElement | null;
  currentFrameRef: React.MutableRefObject<number>;
}

/**
 * Full-bleed DPR-aware <canvas> that renders video frames using object-fit: cover math.
 */
export const ScrollCanvas = forwardRef<ScrollCanvasHandle, ScrollCanvasProps>(
  function ScrollCanvas({ getBestFrame, currentFrameRef }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const drawImageCover = useCallback((img: HTMLImageElement) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!cw || !ch || !iw || !ih) return;

      const canvasRatio = cw / ch;
      const imageRatio = iw / ih;

      let drawWidth = cw;
      let drawHeight = ch;
      let offsetX = 0;
      let offsetY = 0;

      if (canvasRatio > imageRatio) {
        drawWidth = cw;
        drawHeight = cw / imageRatio;
        offsetY = (ch - drawHeight) * 0.5;
      } else {
        drawHeight = ch;
        drawWidth = ch * imageRatio;
        offsetX = (cw - drawWidth) * 0.5;
      }

      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }, []);

    const renderFrame = useCallback(
      (frameIndex: number) => {
        const img = getBestFrame(frameIndex);
        if (img) {
          drawImageCover(img);
        }
      },
      [drawImageCover, getBestFrame]
    );

    useImperativeHandle(
      ref,
      () => ({
        renderFrame,
      }),
      [renderFrame]
    );

    useEffect(() => {
      const resizeCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = window.innerWidth;
        const height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        renderFrame(currentFrameRef.current);
      };

      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      return () => window.removeEventListener('resize', resizeCanvas);
    }, [currentFrameRef, renderFrame]);

    return (
      <canvas
        ref={canvasRef}
        className="walkthrough-canvas"
        aria-label="Interactive architectural house walkthrough"
      />
    );
  }
);
