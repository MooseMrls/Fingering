import React from 'react';

export default function RightSidebar({
  fps,
  handDetected,
  isDrawing,
  pinchDist,
  strokeCount,
  onExportPNG,
  onExportSVG,
  hasContent,
}) {
  const confidence = handDetected ? Math.max(0, Math.min(100, Math.round((1 - pinchDist) * 120))) : 0;

  return (
    <aside style={styles.sidebar}>

      {/* Gesture Guide */}
      <Section label="Gestures">
        <div style={styles.gestureList}>
          <GestureRow emoji="🤏" text="Pinch index + thumb" sub="to draw" />
          <GestureRow emoji="✋" text="Open hand" sub="to lift pen" />
        </div>
      </Section>

      {/* Live Stats */}
      <Section label="Detection">
        <div style={styles.statsGrid}>
          <StatCard value={fps > 0 ? fps : '—'} label="FPS" highlight={fps >= 24} />
          <StatCard value={handDetected ? '1' : '0'} label="Hands" highlight={handDetected} />
        </div>
        <div>
          <div style={styles.confRow}>
            <span style={styles.confLabel}>Tracking</span>
            <span style={{ ...styles.confLabel, color: handDetected ? 'var(--green)' : 'var(--text-muted)' }}>
              {handDetected ? `${confidence}%` : 'None'}
            </span>
          </div>
          <div style={styles.confBarWrap}>
            <div
              style={{
                ...styles.confBar,
                width: `${confidence}%`,
                background: confidence > 70 ? 'var(--green)' : confidence > 40 ? 'var(--amber)' : 'var(--red)',
              }}
            />
          </div>
        </div>
        <div style={styles.stateTag}>
          <div
            style={{
              ...styles.stateDot,
              background: isDrawing ? 'var(--purple)' : handDetected ? 'var(--green)' : 'var(--text-dim)',
              boxShadow: isDrawing ? '0 0 8px var(--purple)' : handDetected ? '0 0 6px var(--green)' : 'none',
            }}
          />
          <span style={styles.stateLabel}>
            {isDrawing ? 'Drawing' : handDetected ? 'Tracking' : 'Waiting for hand'}
          </span>
        </div>
      </Section>

      {/* Session */}
      <Section label="Session">
        <div style={styles.sessionStat}>
          <span style={styles.sessionNum}>{strokeCount}</span>
          <span style={styles.sessionLabel}>strokes drawn</span>
        </div>
      </Section>

      {/* Export */}
      <Section label="Export">
        <div style={styles.exportGroup}>
          <ExportBtn label="Save as PNG" sub="Transparent bg" icon={<ImgIcon />} onClick={onExportPNG} disabled={!hasContent} />
          <ExportBtn label="Save as SVG" sub="Vector format" icon={<VecIcon />} onClick={onExportSVG} disabled={!hasContent} />
        </div>
        {!hasContent && (
          <p style={styles.exportHint}>Draw something to enable export</p>
        )}
      </Section>

      {/* Tips */}
      <Section label="Tips">
        <div style={styles.tipsList}>
          <Tip text="Keep your hand 30–50 cm from the camera for best results." />
          <Tip text="Good lighting improves finger detection accuracy." />
          <Tip text="Slow, deliberate pinches give cleaner strokes." />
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

function GestureRow({ emoji, text, sub }) {
  return (
    <div style={styles.gestureRow}>
      <div style={styles.gestureIcon}>{emoji}</div>
      <div>
        <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 400 }}>{text}</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</div>
      </div>
    </div>
  );
}

function StatCard({ value, label, highlight }) {
  return (
    <div style={styles.statCard}>
      <div style={{ ...styles.statVal, color: highlight ? 'var(--text)' : 'var(--text-muted)' }}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
    </div>
  );
}

function ExportBtn({ label, sub, icon, onClick, disabled }) {
  const [hovered, setHovered] = React.useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles.exportBtn,
        opacity: disabled ? 0.35 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        background: hovered && !disabled ? 'var(--surface3)' : 'var(--surface2)',
        borderColor: hovered && !disabled ? 'var(--border-md)' : 'var(--border)',
      }}
    >
      <div style={styles.exportIcon}>{icon}</div>
      <div>
        <div style={{ fontSize: 12, color: 'var(--text)' }}>{label}</div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{sub}</div>
      </div>
    </button>
  );
}

function Tip({ text }) {
  return (
    <div style={styles.tip}>
      <div style={styles.tipDot} />
      <span style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>{text}</span>
    </div>
  );
}

function ImgIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

function VecIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
    </svg>
  );
}

const styles = {
  sidebar: {
    width: 'var(--right-w)',
    borderLeft: '1px solid var(--border)',
    background: 'var(--dark)',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    flexShrink: 0,
    animation: 'fadeUp 0.4s 0.1s ease both',
  },
  section: {
    padding: '18px 14px',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: 500,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
  },
  gestureList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  gestureRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  gestureIcon: {
    width: 30,
    height: 30,
    borderRadius: 7,
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    flexShrink: 0,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 7,
  },
  statCard: {
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xs)',
    padding: '9px 10px',
  },
  statVal: {
    fontSize: 22,
    fontWeight: 300,
    letterSpacing: '-0.03em',
    lineHeight: 1,
    marginBottom: 3,
    fontVariantNumeric: 'tabular-nums',
  },
  statLabel: {
    fontSize: 9,
    color: 'var(--text-muted)',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  confRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  confLabel: {
    fontSize: 11,
    color: 'var(--text-muted)',
  },
  confBarWrap: {
    height: 3,
    background: 'var(--border)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  confBar: {
    height: '100%',
    borderRadius: 2,
    transition: 'width 0.2s, background 0.3s',
  },
  stateTag: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '7px 10px',
    borderRadius: 'var(--radius-xs)',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
  },
  stateDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    transition: 'background 0.3s, box-shadow 0.3s',
    flexShrink: 0,
  },
  stateLabel: {
    fontSize: 11,
    color: 'var(--text-muted)',
  },
  sessionStat: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  sessionNum: {
    fontSize: 32,
    fontWeight: 300,
    letterSpacing: '-0.04em',
    color: 'var(--text)',
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',
  },
  sessionLabel: {
    fontSize: 11,
    color: 'var(--text-muted)',
  },
  exportGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  exportBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '9px 10px',
    borderRadius: 'var(--radius-xs)',
    border: '1px solid var(--border)',
    textAlign: 'left',
    transition: 'background 0.15s, border-color 0.15s',
  },
  exportIcon: {
    color: 'var(--text-muted)',
    flexShrink: 0,
  },
  exportHint: {
    fontSize: 10,
    color: 'var(--text-dim)',
    letterSpacing: '0.02em',
  },
  tipsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  tip: {
    display: 'flex',
    gap: 8,
    alignItems: 'flex-start',
  },
  tipDot: {
    width: 4,
    height: 4,
    borderRadius: '50%',
    background: 'var(--text-dim)',
    marginTop: 5,
    flexShrink: 0,
  },
};
