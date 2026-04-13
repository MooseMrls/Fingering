import React from 'react';

const COLORS = [
  { name: 'Ink', value: '#eeebe4' },
  { name: 'Gold', value: '#c9a055' },
  { name: 'Red', value: '#e05c4b' },
  { name: 'Blue', value: '#5b8dee' },
  { name: 'Green', value: '#4caf7d' },
  { name: 'Purple', value: '#9b7fe8' },
  { name: 'Amber', value: '#e8a442' },
  { name: 'Pink', value: '#e06890' },
  { name: 'Teal', value: '#3ecfcf' },
  { name: 'Rose', value: '#f0a5a5' },
  { name: 'Lime', value: '#9ccc65' },
  { name: 'Sky', value: '#81d4fa' },
];

export default function LeftSidebar({
  videoRef,
  miniHandCanvasRef,
  cameraState,
  onStartCamera,
  color,
  onColorChange,
  brushSize,
  onBrushSizeChange,
  opacity,
  onOpacityChange,
  onClear,
  onUndo,
  strokeCount,
}) {
  return (
    <aside style={styles.sidebar}>

      {/* Camera */}
      <Section label="Camera">
        <div style={styles.camWrap}>
          <video
            ref={videoRef}
            style={styles.video}
            playsInline
            muted
            autoPlay
          />
          <canvas ref={miniHandCanvasRef} style={styles.miniCanvas} />
          {cameraState === 'off' && (
            <div style={styles.camPlaceholder}>
              <CameraIcon />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>No camera</span>
            </div>
          )}
          {cameraState === 'loading' && (
            <div style={styles.camPlaceholder}>
              <div style={styles.spinner} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Connecting…</span>
            </div>
          )}
        </div>
        <button
          style={{
            ...styles.startBtn,
            opacity: cameraState === 'loading' ? 0.5 : 1,
            cursor: cameraState === 'loading' ? 'not-allowed' : 'pointer',
          }}
          onClick={onStartCamera}
          disabled={cameraState !== 'off'}
        >
          {cameraState === 'off'
            ? 'Start Camera'
            : cameraState === 'loading'
              ? 'Connecting…'
              : '● Camera Active'}
        </button>
      </Section>

      {/* Color */}
      <Section label="Color">
        <div style={styles.palette}>
          {COLORS.map((c) => (
            <button
              key={c.value}
              title={c.name}
              style={{
                ...styles.swatch,
                background: c.value,
                borderColor: color === c.value ? 'white' : 'transparent',
                transform: color === c.value ? 'scale(1.15)' : 'scale(1)',
              }}
              onClick={() => onColorChange(c.value)}
            />
          ))}
        </div>
        <div style={styles.colorPreview}>
          <div style={{ ...styles.colorDot, background: color }} />
          <span style={styles.colorHex}>{color}</span>
        </div>
      </Section>

      {/* Brush */}
      <Section label="Brush Size">
        <div style={styles.sliderRow}>
          <div style={styles.brushPreview}>
            <div
              style={{
                borderRadius: '50%',
                background: color,
                width: Math.min(brushSize, 22),
                height: Math.min(brushSize, 22),
                transition: 'all 0.15s',
              }}
            />
          </div>
          <input
            type="range"
            min={2}
            max={28}
            step={1}
            value={brushSize}
            onChange={(e) => onBrushSizeChange(Number(e.target.value))}
            style={{ flex: 1 }}
          />
          <span style={styles.sliderVal}>{brushSize}px</span>
        </div>
      </Section>

      {/* Opacity */}
      <Section label="Opacity">
        <div style={styles.sliderRow}>
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            style={{ flex: 1 }}
          />
          <span style={styles.sliderVal}>{opacity}%</span>
        </div>
      </Section>

      {/* Tools */}
      <Section label="Canvas">
        <div style={styles.toolGroup}>
          <ToolBtn icon={<UndoIcon />} label={`Undo${strokeCount > 0 ? ` (${strokeCount})` : ''}`} onClick={onUndo} disabled={strokeCount === 0} />
          <ToolBtn icon={<TrashIcon />} label="Clear canvas" onClick={onClear} disabled={strokeCount === 0} danger />
        </div>
      </Section>

    </aside>
  );
}

function Section({ label, children }) {
  return (
    <div style={styles.section}>
      <div style={styles.sectionLabel}>{label}</div>
      {children}
    </div>
  );
}

function ToolBtn({ icon, label, onClick, disabled, danger }) {
  const [hovered, setHovered] = React.useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles.toolBtn,
        opacity: disabled ? 0.35 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        background: hovered && !disabled
          ? danger ? 'rgba(224,92,75,0.1)' : 'var(--surface3)'
          : 'transparent',
        borderColor: hovered && !disabled
          ? danger ? 'rgba(224,92,75,0.4)' : 'var(--border-md)'
          : 'var(--border)',
        color: hovered && !disabled && danger ? 'var(--red)' : 'var(--text-muted)',
      }}
    >
      {icon}
      {label}
    </button>
  );
}

function CameraIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.25 }}>
      <path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function UndoIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="9 14 4 9 9 4" /><path d="M20 20v-7a4 4 0 0 0-4-4H4" />
    </svg>
  );
}

const styles = {
  sidebar: {
    width: 'var(--sidebar-w)',
    borderRight: '1px solid var(--border)',
    background: 'var(--dark)',
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    overflowY: 'auto',
    flexShrink: 0,
  },
  section: {
    padding: '18px 16px',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    animation: 'fadeUp 0.4s ease both',
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: 500,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
  },
  camWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: '4/3',
    borderRadius: 'var(--radius-sm)',
    overflow: 'hidden',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
  },
  video: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transform: 'scaleX(-1)',
    display: 'block',
  },
  miniCanvas: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    transform: 'scaleX(-1)',
  },
  camPlaceholder: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    color: 'var(--text-muted)',
  },
  spinner: {
    width: 22,
    height: 22,
    border: '2px solid var(--border-bright)',
    borderTop: '2px solid var(--purple)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  startBtn: {
    width: '100%',
    padding: '10px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--purple)',
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 500,
    border: 'none',
    transition: 'opacity 0.2s, transform 0.15s',
  },
  palette: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: 7,
  },
  swatch: {
    aspectRatio: '1',
    borderRadius: 5,
    border: '2px solid transparent',
    cursor: 'pointer',
    transition: 'transform 0.15s, border-color 0.15s',
    padding: 0,
  },
  colorPreview: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: '50%',
  },
  colorHex: {
    fontSize: 11,
    color: 'var(--text-muted)',
    fontFamily: 'monospace',
    letterSpacing: '0.04em',
  },
  sliderRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  brushPreview: {
    width: 28,
    height: 28,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sliderVal: {
    fontSize: 11,
    color: 'var(--text-muted)',
    minWidth: 30,
    textAlign: 'right',
    fontVariantNumeric: 'tabular-nums',
  },
  toolGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
  },
  toolBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 11px',
    borderRadius: 'var(--radius-xs)',
    border: '1px solid var(--border)',
    color: 'var(--text-muted)',
    fontSize: 12,
    fontWeight: 400,
    transition: 'background 0.15s, color 0.15s, border-color 0.15s',
    textAlign: 'left',
    background: 'transparent',
  },
};
