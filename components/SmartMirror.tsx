'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

// ─── SVG Icon primitives ───────────────────────────────────────────────────────

function IconCameraOn() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14
           M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
}

function IconCameraOff() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542
           7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

function IconMail() {
  return (
    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8
           M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function IconGlobe() {
  return (
    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945
           M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0
           2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064
           M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function IconSun() {
  return (
    <svg width="46" height="46" fill="none" stroke="rgba(255,210,80,0.7)" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
        d="M12 3v1m0 16v1m9-9h-1M4 12H3
           m15.364-6.364l-.707.707M6.343 17.657l-.707.707
           M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707
           M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function SmartMirror() {
  const videoRef   = useRef<HTMLVideoElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const rafRef     = useRef<number | null>(null);
  const streamRef  = useRef<MediaStream | null>(null);

  const [camActive, setCamActive]   = useState(false);
  const [camError,  setCamError]    = useState('');
  const [mirrored,  setMirrored]    = useState(true);
  const [time,      setTime]        = useState('');
  const [date,      setDate]        = useState('');

  // ── Clock ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
      setDate(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // ── Canvas draw loop ──────────────────────────────────────────────────────
  const startDraw = useCallback(() => {
    const canvas = canvasRef.current;
    const video  = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      if (video.readyState >= 2) {
        canvas.width  = canvas.offsetWidth  || window.innerWidth;
        canvas.height = canvas.offsetHeight || window.innerHeight;
        ctx.save();
        if (mirrored) {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);
  }, [mirrored]);

  const stopDraw = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  // Re-run draw loop when mirrored state changes
  useEffect(() => {
    if (camActive) {
      stopDraw();
      startDraw();
    }
  }, [mirrored, camActive, startDraw, stopDraw]);

  // ── Camera control ────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCamActive(true);
          setCamError('');
          startDraw();
        };
      }
    } catch {
      setCamError('Camera access denied or unavailable');
      setCamActive(false);
    }
  }, [startDraw]);

  const stopCamera = useCallback(() => {
    stopDraw();
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCamActive(false);
    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [stopDraw]);

  const toggleCamera = () => (camActive ? stopCamera() : startCamera());

  // Auto-start on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopDraw();
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={s.root}>

      {/* Hidden video element — feeds into canvas */}
      <video ref={videoRef} autoPlay playsInline muted style={{ display: 'none' }} />

      {/* ── Mirror canvas — full bleed background ── */}
      <canvas
        ref={canvasRef}
        style={{
          ...s.mirrorCanvas,
          opacity: camActive ? 1 : 0,
        }}
      />

      {/* ── Darkening overlay so HUD reads over reflection ── */}
      <div style={s.overlay} />

      {/* ── CRT scanline texture ── */}
      <div style={s.scanlines} />

      {/* ── Idle placeholder when camera is off ── */}
      {!camActive && (
        <div style={s.idleCenter}>
          <div style={s.idleIcon}>
            <svg width="48" height="48" fill="none" stroke="rgba(255,255,255,0.15)" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.8}
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14
                   M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <p style={s.idleText}>
            {camError || 'AWAITING MIRROR FEED'}
          </p>
        </div>
      )}

      {/* ══════════════════════════════════════
          HUD LAYER
      ══════════════════════════════════════ */}
      <div style={s.hud}>

        {/* ── Top status bar ── */}
        <div style={s.topBar}>
          {/* Status indicator dot */}
          <div style={{
            ...s.statusDot,
            background: camActive ? 'rgba(100,255,175,0.9)' : 'rgba(255,255,255,0.18)',
            boxShadow: camActive ? '0 0 8px rgba(100,255,175,0.55)' : 'none',
          }} />
          <span style={s.statusLabel}>
            {camActive ? 'MIRROR ACTIVE' : 'MIRROR STANDBY'}
          </span>

          <div style={{ flex: 1 }} />

          {/* Flip toggle */}
          <button
            onClick={() => setMirrored(m => !m)}
            style={s.chip}
            title="Toggle mirror flip"
          >
            ↔&nbsp;{mirrored ? 'MIRRORED' : 'NORMAL'}
          </button>

          {/* Camera toggle */}
          <button
            onClick={toggleCamera}
            style={{ ...s.chip, marginLeft: 8 }}
            title={camActive ? 'Stop mirror' : 'Start mirror'}
          >
            {camActive ? <IconCameraOn /> : <IconCameraOff />}
            <span style={{ marginLeft: 5 }}>
              {camActive ? 'STOP' : 'START'}
            </span>
          </button>
        </div>

        {/* ── Main content area ── */}
        <div style={s.mainRow}>

          {/* LEFT — Clock */}
          <div style={s.leftPanel}>
            <div style={s.clockEyebrow}>TEMPORAL NODE</div>
            <div style={s.clockTime}>{time || '00:00'}</div>
            <div style={s.clockDate}>{date || '—'}</div>
          </div>

          {/* Spacer — keeps the centre clear (your face goes here) */}
          <div style={{ flex: 1 }} />

          {/* RIGHT — Weather + Actions */}
          <div style={s.rightPanel}>

            {/* Weather card */}
            <div style={s.weatherCard}>
              <IconSun />
              <div>
                <div style={s.weatherTemp}>17°</div>
                <div style={s.weatherSub}>11° / 21° · Partly Cloudy</div>
              </div>
            </div>

            <div style={s.divider} />

            {/* Quick actions */}
            <div style={s.actions}>
              {[
                { Icon: IconMail,   label: 'email gateway'   },
                { Icon: IconSearch, label: 'search console'  },
                { Icon: IconGlobe,  label: 'network system'  },
              ].map(({ Icon, label }) => (
                <ActionRow key={label} Icon={Icon} label={label} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Bottom edge strip ── */}
        <div style={s.bottomBar}>
          <span style={s.cornerGlyph}>◤</span>
          <div style={s.bottomLine} />
          <span style={{ ...s.cornerGlyph, transform: 'scaleX(-1)', display: 'inline-block' }}>◤</span>
        </div>
      </div>

      {/* ── Acrylic corner brackets ── */}
      <div style={{ ...s.bracket, top: 14, left:  14, borderTop:    '1.5px solid rgba(255,255,255,0.28)', borderLeft:   '1.5px solid rgba(255,255,255,0.28)', borderRadius: '6px 0 0 0' }} />
      <div style={{ ...s.bracket, top: 14, right: 14, borderTop:    '1.5px solid rgba(255,255,255,0.28)', borderRight:  '1.5px solid rgba(255,255,255,0.28)', borderRadius: '0 6px 0 0' }} />
      <div style={{ ...s.bracket, bottom: 14, left:  14, borderBottom: '1.5px solid rgba(255,255,255,0.28)', borderLeft:   '1.5px solid rgba(255,255,255,0.28)', borderRadius: '0 0 0 6px' }} />
      <div style={{ ...s.bracket, bottom: 14, right: 14, borderBottom: '1.5px solid rgba(255,255,255,0.28)', borderRight:  '1.5px solid rgba(255,255,255,0.28)', borderRadius: '0 0 6px 0' }} />

    </div>
  );
}

// ─── Action row sub-component ──────────────────────────────────────────────────

function ActionRow({ Icon, label }: { Icon: () => JSX.Element; label: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{ ...s.actionRow, opacity: hovered ? 1 : 0.48 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span style={s.actionIcon}><Icon /></span>
      <span style={{
        ...s.actionLabel,
        transform: hovered ? 'translateX(4px)' : 'translateX(0)',
        transition: 'transform 0.2s ease',
      }}>
        {label}
      </span>
    </div>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const MONO = "'SF Mono', 'Fira Mono', 'Roboto Mono', 'Courier New', monospace";

const s: Record<string, React.CSSProperties> = {
  root: {
    position: 'fixed',
    inset: 0,
    width: '100vw',
    height: '100vh',
    background: '#000',
    overflow: 'hidden',
    fontFamily: MONO,
    color: '#fff',
    userSelect: 'none',
  },

  // ── Mirror canvas ──────────────────────────────────────────
  mirrorCanvas: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    transition: 'opacity 0.9s ease',
  },

  // ── Overlays ───────────────────────────────────────────────
  overlay: {
    position: 'absolute',
    inset: 0,
    // Heavier at corners so text edges stay legible; lighter centre keeps face visible
    background:
      'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0.55) 100%)',
    pointerEvents: 'none',
  },
  scanlines: {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.012) 2px, rgba(255,255,255,0.012) 4px)',
    pointerEvents: 'none',
  },

  // ── Idle state ─────────────────────────────────────────────
  idleCenter: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    pointerEvents: 'none',
  },
  idleIcon: {
    opacity: 0.4,
  },
  idleText: {
    fontSize: 10,
    letterSpacing: '0.25em',
    color: 'rgba(255,255,255,0.28)',
    fontFamily: MONO,
  },

  // ── HUD container ──────────────────────────────────────────
  hud: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 32px 18px',
  },

  // ── Top status bar ─────────────────────────────────────────
  topBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    flexShrink: 0,
    transition: 'background 0.4s, box-shadow 0.4s',
  },
  statusLabel: {
    fontSize: 9,
    letterSpacing: '0.24em',
    color: 'rgba(255,255,255,0.36)',
    fontFamily: MONO,
  },
  chip: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.14)',
    borderRadius: 6,
    color: 'rgba(255,255,255,0.48)',
    padding: '5px 10px',
    fontSize: 9,
    letterSpacing: '0.12em',
    fontFamily: MONO,
    cursor: 'pointer',
    transition: 'background 0.15s, color 0.15s, border-color 0.15s',
  },

  // ── Main content row ───────────────────────────────────────
  mainRow: {
    flex: 1,
    display: 'flex',
    alignItems: 'flex-end',
    paddingBottom: 20,
  },

  // ── Left clock panel ───────────────────────────────────────
  leftPanel: {
    display: 'flex',
    flexDirection: 'column',
  },
  clockEyebrow: {
    fontSize: 8,
    letterSpacing: '0.30em',
    color: 'rgba(255,255,255,0.22)',
    marginBottom: 6,
    fontFamily: MONO,
  },
  clockTime: {
    // Fluid size: big on large screens, smaller on mobile
    fontSize: 'clamp(60px, 11vw, 104px)',
    fontWeight: 200,
    letterSpacing: '-0.02em',
    lineHeight: 1,
    color: '#fff',
    // subtle glow — just enough to lift off the reflection
    textShadow: '0 0 60px rgba(255,255,255,0.10)',
    fontFamily: MONO,
  },
  clockDate: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.36)',
    fontWeight: 400,
    letterSpacing: '0.07em',
    marginTop: 10,
    textTransform: 'lowercase',
    fontFamily: MONO,
  },

  // ── Right panel ────────────────────────────────────────────
  rightPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
    alignItems: 'flex-end',
    minWidth: 190,
  },

  // Weather
  weatherCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.09)',
    borderRadius: 16,
    padding: '12px 18px',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
  },
  weatherTemp: {
    fontSize: 32,
    fontWeight: 200,
    lineHeight: 1,
    fontFamily: MONO,
  },
  weatherSub: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.36)',
    letterSpacing: '0.06em',
    marginTop: 4,
    fontFamily: MONO,
  },

  // Divider
  divider: {
    width: '100%',
    height: 1,
    background: 'rgba(255,255,255,0.07)',
  },

  // Actions
  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    alignItems: 'flex-end',
  },
  actionRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
  actionIcon: {
    color: 'rgba(255,255,255,0.4)',
    display: 'flex',
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 11,
    letterSpacing: '0.14em',
    textTransform: 'lowercase',
    color: '#fff',
    fontFamily: MONO,
  },

  // ── Bottom bar ─────────────────────────────────────────────
  bottomBar: {
    display: 'flex',
    alignItems: 'center',
    height: 16,
  },
  cornerGlyph: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.20)',
    lineHeight: 1,
  },
  bottomLine: {
    flex: 1,
    height: 1,
    background: 'rgba(255,255,255,0.06)',
    margin: '0 10px',
  },

  // ── Acrylic corner brackets ────────────────────────────────
  bracket: {
    position: 'absolute',
    width: 22,
    height: 22,
  },
};