import React, { useRef, useState, useCallback, useEffect } from 'react';
import Navbar from './components/Navbar';
import LeftSidebar from './components/LeftSidebar';
import DrawingCanvas from './components/DrawingCanvas';
import RightSidebar from './components/RightSidebar';
import { useHandTracking } from './hooks/useHandTracking';
import { useDrawingCanvas } from './hooks/useDrawingCanvas';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
];

export default function App() {
  const videoRef = useRef(null);
  const miniHandCanvasRef = useRef(null);
  const handCanvasRef = useRef(null);

  const [color, setColor] = useState('#eeebe4');
  const [brushSize, setBrushSize] = useState(6);
  const [opacity, setOpacity] = useState(100);
  const [cameraState, setCameraState] = useState('off'); // off | loading | on
  const [handDetected, setHandDetected] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [fps, setFps] = useState(0);
  const [pinchDist, setPinchDist] = useState(1);

  const fpsRef = useRef({ count: 0, last: Date.now() });

  const { drawCanvasRef, draw, undo, clear, exportPNG, exportSVG, resizeCanvas, strokeCount, hasContent } = useDrawingCanvas();

  // Draw hand skeleton + fingertip on a canvas
  const drawHandOverlay = useCallback((canvas, landmarks, W, H, isPinching, activeColor) => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!landmarks) return;

    const lm = landmarks;

    // Skeleton
    ctx.strokeStyle = 'rgba(208, 200, 240, 0.20)';
    ctx.lineWidth = 1;
    HAND_CONNECTIONS.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(lm[a].x * W, lm[a].y * H);
      ctx.lineTo(lm[b].x * W, lm[b].y * H);
      ctx.stroke();
    });

    // Joints
    [0, 4, 5, 8, 9, 12, 13, 16, 17, 20].forEach((i) => {
      ctx.beginPath();
      ctx.arc(lm[i].x * W, lm[i].y * H, i === 8 || i === 4 ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = i === 8 || i === 4 ? 'rgba(208, 200, 240, 0.65)' : 'rgba(208, 200, 240, 0.22)';
      ctx.fill();
    });

    // Index fingertip ring
    const tx = lm[8].x * W;
    const ty = lm[8].y * H;
    const radius = isPinching ? 11 : 8;

    ctx.beginPath();
    ctx.arc(tx, ty, radius, 0, Math.PI * 2);
    ctx.strokeStyle = isPinching ? activeColor : 'rgba(208, 200, 240, 0.5)';
    ctx.lineWidth = isPinching ? 2.5 : 1.5;
    ctx.stroke();

    if (isPinching) {
      ctx.beginPath();
      ctx.arc(tx, ty, radius - 3, 0, Math.PI * 2);
      ctx.fillStyle = activeColor + '40';
      ctx.fill();
    }
  }, []);


  // Mediapipe results handler
  const onResults = useCallback((results) => {
    // FPS counter
    fpsRef.current.count++;
    const now = Date.now();
    if (now - fpsRef.current.last >= 1000) {
      setFps(fpsRef.current.count);
      fpsRef.current = { count: 0, last: now };
    }

    const drawCanvas = drawCanvasRef.current;
    const handCanvas = handCanvasRef.current;
    const miniCanvas = miniHandCanvasRef.current;
    const video = videoRef.current;
    if (!drawCanvas || !handCanvas) return;

    // Ensure canvas dimensions match their container
    const parent = drawCanvas.parentElement;
    if (parent) {
      const { width, height } = parent.getBoundingClientRect();
      if (drawCanvas.width !== Math.round(width) || drawCanvas.height !== Math.round(height)) {
        drawCanvas.width = Math.round(width);
        drawCanvas.height = Math.round(height);
        handCanvas.width = Math.round(width);
        handCanvas.height = Math.round(height);
      }
    }

    const W = handCanvas.width;
    const H = handCanvas.height;

    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      setHandDetected(false);
      setIsDrawing(false);
      setPinchDist(1);
      // Clear overlays
      handCanvas.getContext('2d').clearRect(0, 0, W, H);
      if (miniCanvas) miniCanvas.getContext('2d').clearRect(0, 0, miniCanvas.width, miniCanvas.height);
      draw({ x: 0, y: 0, isPinching: false, color, brushSize, opacity });
      return;
    }

    const lm = results.multiHandLandmarks[0];
    setHandDetected(true);

    const idx = lm[8];
    const thumb = lm[4];
    const dist = Math.hypot(idx.x - thumb.x, idx.y - thumb.y);
    const isPinching = dist < 0.072;
    setPinchDist(dist);
    setIsDrawing(isPinching);

    // Main canvas overlay (mirrored)
    const hCtx = handCanvas.getContext('2d');
    hCtx.clearRect(0, 0, W, H);

    // Mirror for main canvas
    const mirroredLm = lm.map((p) => ({ ...p, x: 1 - p.x }));
    drawHandOverlay(handCanvas, mirroredLm, W, H, isPinching, color);

    // Mini preview (not mirrored — video is CSS-mirrored)
    if (miniCanvas && video) {
      miniCanvas.width = miniCanvas.offsetWidth || 220;
      miniCanvas.height = miniCanvas.offsetHeight || 165;
      drawHandOverlay(miniCanvas, lm, miniCanvas.width, miniCanvas.height, isPinching, color);
    }

    // Draw on canvas
    draw({ x: idx.x, y: idx.y, isPinching, color, brushSize, opacity });
  }, [draw, color, brushSize, opacity, drawHandOverlay, drawCanvasRef]);

  const { start, loading } = useHandTracking({ onResults });

  const handleStartCamera = useCallback(async () => {
    if (cameraState !== 'off') return;
    setCameraState('loading');
    try {
      await start(videoRef.current);
      setCameraState('on');
    } catch (err) {
      setCameraState('off');
      alert('Could not access camera. Please grant permission and try again.');
    }
  }, [cameraState, start]);

  const handleResize = useCallback(() => {
    resizeCanvas();
    // Also resize hand canvas
    const hc = handCanvasRef.current;
    const dc = drawCanvasRef.current;
    if (hc && dc) {
      hc.width = dc.width;
      hc.height = dc.height;
    }
  }, [resizeCanvas, drawCanvasRef]);

  // Spin keyframe injection
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <div style={styles.app}>
      <Navbar
        cameraState={cameraState}
        isDrawing={isDrawing}
        handDetected={handDetected}
      />
      <div style={styles.body}>
        <LeftSidebar
          videoRef={videoRef}
          miniHandCanvasRef={miniHandCanvasRef}
          cameraState={cameraState}
          onStartCamera={handleStartCamera}
          color={color}
          onColorChange={setColor}
          brushSize={brushSize}
          onBrushSizeChange={setBrushSize}
          opacity={opacity}
          onOpacityChange={setOpacity}
          onClear={clear}
          onUndo={undo}
          strokeCount={strokeCount}
        />
        <DrawingCanvas
          drawCanvasRef={drawCanvasRef}
          handCanvasRef={handCanvasRef}
          hasContent={hasContent}
          onResize={handleResize}
        />
        <RightSidebar
          fps={fps}
          handDetected={handDetected}
          isDrawing={isDrawing}
          pinchDist={pinchDist}
          strokeCount={strokeCount}
          onExportPNG={exportPNG}
          onExportSVG={exportSVG}
          hasContent={hasContent}
        />
      </div>
    </div>
  );
}

const styles = {
  app: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
    overflow: 'hidden',
    background: 'var(--bg)',
  },
  body: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
    minHeight: 0,
  },
};
