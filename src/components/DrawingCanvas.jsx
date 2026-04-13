import React, { useEffect } from 'react';

export default function DrawingCanvas({ drawCanvasRef, handCanvasRef, hasContent, onResize }) {
  useEffect(() => {
    const ro = new ResizeObserver(() => onResize?.());
    const el = drawCanvasRef.current?.parentElement;
    if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [drawCanvasRef, onResize]);

  return (
    <main style={styles.main}>
      {/* Dot grid */}
      <div style={styles.dotGrid} />

      {/* Ambient glows */}
      <div style={styles.glowTL} />
      <div style={styles.glowBR} />

      {/* Empty state */}
      {!hasContent && (
        <div style={styles.emptyState}>
          <div style={styles.emptyTitle}>Start drawing</div>
          <div style={styles.emptySub}>Pinch your fingers together to draw</div>
        </div>
      )}

      {/* Canvases */}
      <canvas ref={drawCanvasRef} style={styles.drawCanvas} />
      <canvas ref={handCanvasRef} style={styles.handCanvas} />
    </main>
  );
}

const styles = {
  main: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    background: 'var(--bg)',
    minWidth: 0,
  },
  dotGrid: {
    position: 'absolute',
    inset: 0,
    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.055) 1px, transparent 1px)',
    backgroundSize: '26px 26px',
    pointerEvents: 'none',
    zIndex: 0,
  },
  glowTL: {
    position: 'absolute',
    top: -120,
    left: -120,
    width: 400,
    height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(201,160,85,0.05) 0%, transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  glowBR: {
    position: 'absolute',
    bottom: -120,
    right: -120,
    width: 400,
    height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(91,141,238,0.04) 0%, transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  emptyState: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    pointerEvents: 'none',
    zIndex: 1,
    animation: 'fadeUp 0.6s ease both',
  },
  emptyTitle: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 32,
    color: 'rgba(238,235,228,0.06)',
    letterSpacing: '-0.02em',
    userSelect: 'none',
  },
  emptySub: {
    fontSize: 12,
    color: 'rgba(238,235,228,0.04)',
    letterSpacing: '0.05em',
    userSelect: 'none',
  },
  drawCanvas: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    zIndex: 2,
    cursor: 'crosshair',
  },
  handCanvas: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    zIndex: 3,
    pointerEvents: 'none',
  },
};
