import { useRef, useCallback, useState } from 'react';

// Exponential smoothing factor: 0 = no smoothing, 1 = frozen
// 0.85 gives a nice balance — feels responsive but eliminates jitter
const SMOOTH = 0.82;

// Minimum pixel movement before a new point is drawn (dead zone)
// Eliminates micro-jitter when hand is "still"
const MIN_DIST_PX = 4;

export function useDrawingCanvas() {
  const drawCanvasRef = useRef(null);
  const strokesRef = useRef([]); // array of ImageData snapshots for undo
  const currentStrokeRef = useRef(false);
  const lastPosRef = useRef(null);       // last drawn position (smoothed)
  const smoothedPosRef = useRef(null);   // running smoothed coordinate
  const [strokeCount, setStrokeCount] = useState(0);
  const [hasContent, setHasContent] = useState(false);

  const resizeCanvas = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const { width, height } = parent.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvas.width = width;
    canvas.height = height;
    ctx.putImageData(imageData, 0, 0);
  }, []);

  const saveSnapshot = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    strokesRef.current.push(snap);
    if (strokesRef.current.length > 50) strokesRef.current.shift();
  }, []);

  const draw = useCallback(({ x, y, isPinching, color, brushSize, opacity }) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Raw mirrored pixel position
    const rawX = canvas.width - x * canvas.width;
    const rawY = y * canvas.height;

    // --- Exponential smoothing ---
    // Blend new raw position with the previous smoothed position
    if (!smoothedPosRef.current) {
      smoothedPosRef.current = { x: rawX, y: rawY };
    } else {
      smoothedPosRef.current = {
        x: smoothedPosRef.current.x * SMOOTH + rawX * (1 - SMOOTH),
        y: smoothedPosRef.current.y * SMOOTH + rawY * (1 - SMOOTH),
      };
    }

    const sx = smoothedPosRef.current.x;
    const sy = smoothedPosRef.current.y;

    if (isPinching) {
      if (!currentStrokeRef.current) {
        saveSnapshot();
        currentStrokeRef.current = true;
        lastPosRef.current = { x: sx, y: sy };
        setHasContent(true);
        return;
      }

      if (lastPosRef.current) {
        const dx = sx - lastPosRef.current.x;
        const dy = sy - lastPosRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // --- Dead zone: skip tiny movements ---
        if (dist < MIN_DIST_PX) return;

        // --- Quadratic Bézier for smooth curves ---
        // Control point is the midpoint between last and current
        const cpx = (lastPosRef.current.x + sx) / 2;
        const cpy = (lastPosRef.current.y + sy) / 2;

        ctx.beginPath();
        ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
        ctx.quadraticCurveTo(cpx, cpy, sx, sy);
        ctx.strokeStyle = color;
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = opacity / 100;
        ctx.stroke();
        ctx.globalAlpha = 1;

        lastPosRef.current = { x: sx, y: sy };
      }
    } else {
      if (currentStrokeRef.current) {
        currentStrokeRef.current = false;
        setStrokeCount((c) => c + 1);
      }
      lastPosRef.current = null;
      smoothedPosRef.current = null; // reset smoother when pen lifts
    }

    return { x: sx, y: sy };
  }, [saveSnapshot]);

  const undo = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas || strokesRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    const snap = strokesRef.current.pop();
    ctx.putImageData(snap, 0, 0);
    setStrokeCount((c) => Math.max(0, c - 1));
    if (strokesRef.current.length === 0 && strokeCount <= 1) setHasContent(false);
  }, [strokeCount]);

  const clear = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    saveSnapshot();
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
    setHasContent(false);
  }, [saveSnapshot]);

  const exportPNG = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `morbit-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  const exportSVG = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}">
  <image href="${dataUrl}" width="${canvas.width}" height="${canvas.height}"/>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const link = document.createElement('a');
    link.download = `morbit-${Date.now()}.svg`;
    link.href = URL.createObjectURL(blob);
    link.click();
  }, []);

  return {
    drawCanvasRef,
    draw,
    undo,
    clear,
    exportPNG,
    exportSVG,
    resizeCanvas,
    strokeCount,
    hasContent,
  };
}