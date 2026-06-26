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

// ─── Main component ────────────────────────────────────────────────────────────

export default function SmartMirror() {
  const videoRef   = useRef<HTMLVideoElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const rafRef     = useRef<number | null>(null);
  const streamRef  = useRef<MediaStream | null>(null);

  const [camActive, setCamActive]   = useState(false);
  const [camError,  setCamError]    = useState('');
  const [mirrored,  setMirrored]    = useState(true);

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
      
      const currentVideo = videoRef.current;
      if (currentVideo) {
        currentVideo.srcObject = stream;
        currentVideo.onloadedmetadata = () => {
          currentVideo.play().catch(() => {
            // Catch play interruptions or autoplay blocks gracefully
          });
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

        {/* ── Top control panel area ── */}
        <div style={s.topBar}>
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
      </div>

      {/* ── Acrylic corner brackets ── */}
      <div style={{ ...s.bracket, top: 14, left:  14, borderTop:    '1.5px solid rgba(255,255,255,0.28)', borderLeft:   '1.5px solid rgba(255,255,255,0.28)', borderRadius: '6px 0 0 0' }} />
      <div style={{ ...s.bracket, top: 14, right: 14, borderTop:    '1.5px solid rgba(255,255,255,0.28)', borderRight:  '1.5px solid rgba(255,255,255,0.28)', borderRadius: '0 6px 0 0' }} />
      <div style={{ ...s.bracket, bottom: 14, left:  14, borderBottom: '1.5px solid rgba(255,255,255,0.28)', borderLeft:   '1.5px solid rgba(255,255,255,0.28)', borderRadius: '0 0 0 6px' }} />
      <div style={{ ...s.bracket, bottom: 14, right: 14, borderBottom: '1.5px solid rgba(255,255,255,0.28)', borderRight:  '1.5px solid rgba(255,255,255,0.28)', borderRadius: '0 0 6px 0' }} />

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

  // ── Acrylic corner brackets ────────────────────────────────
  bracket: {
    position: 'absolute',
    width: 22,
    height: 22,
  },
};