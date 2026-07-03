"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { API_BASE_URL } from "@/lib/config";
import GlassCard from "./GlassCard";

export default function HealthCard() {
  const [heartRate, setHeartRate] = useState<number | "--">("--");
  const [spo2, setSpo2] = useState<number | "--">("--");
  const [bodyTemp, setBodyTemp] = useState<number | "--">("--");
  const [status, setStatus] = useState("Unknown");
  
  const [showOverlay, setShowOverlay] = useState(false);
  const [phase, setPhase] = useState<"idle" | "countdown" | "scanning">("idle");
  const [countdown, setCountdown] = useState(3);
  const [scanProgress, setScanProgress] = useState(15);
  
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const startHealthSequence = () => {
    setShowOverlay(true);
    setPhase("countdown");
    setCountdown(3);
  };

  // 1. Countdown Handler: When countdown hits 0, trigger scanning AND the API call immediately
  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdown === 0) {
      setPhase("scanning");
      setScanProgress(15);
      fetchTelemetryData(); // ✨ FIXED: Start backend reading & turn sensor LED on right now!
      return;
    }
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, phase]);

  // 2. UI Timer Progress: Runs purely as a visual countdown indicator while backend reads
  useEffect(() => {
    if (phase !== "scanning") return;
    if (scanProgress === 0) {
      return; // Do nothing here, the API function handles clearing states when it returns
    }
    const timer = setTimeout(() => setScanProgress((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [scanProgress, phase]);

  const fetchTelemetryData = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/health`, { method: "POST" });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();

      setHeartRate(data.heartRate ?? "--");
      setSpo2(data.spo2 ?? "--");
      setBodyTemp(data.bodyTemperature ?? data.bodyTemp ?? "--");
      setStatus(data.status ?? "Normal");
    } catch (error) {
      console.error("Manual biometric check failed:", error);
      setStatus("Error");
    } finally {
      // Safely close the screen overlay once the backend finishes tracking data
      setShowOverlay(false);
      setPhase("idle");
    }
  };

  const metrics = [
    {
      label: "Heart Rate",
      value: heartRate,
      unit: "bpm",
      normalRange: "60 - 90 bpm",
      getColor: (val: number | "--") => {
        if (val === "--") return "text-zinc-500 font-light";
        if (val < 60 || val > 100) return "text-rose-400 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.2)]";
        if (val > 90) return "text-amber-400 font-medium";
        return "text-emerald-400 font-light";
      }
    },
    {
      label: "SpO₂ Level",
      value: spo2,
      unit: "%",
      normalRange: "95% - 100%",
      getColor: (val: number | "--") => {
        if (val === "--") return "text-zinc-500 font-light";
        if (val >= 95) return "text-emerald-400 font-light";
        if (val >= 90) return "text-amber-400 font-medium";
        return "text-rose-400 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.2)]";
      }
    },
    {
      label: "Body Temperature",
      value: bodyTemp,
      unit: "°C",
      normalRange: "36.1°C - 37.2°C",
      getColor: (val: number | "--") => {
        if (val === "--") return "text-zinc-500 font-light";
        if (val < 36.0 || val > 38.0) return "text-rose-400 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.2)]";
        if (val >= 37.3) return "text-amber-400 font-medium";
        return "text-emerald-400 font-light";
      }
    }
  ];

  const renderOverlayPortal = () => {
    if (!showOverlay || !mounted) return null;

    return createPortal(
      <div className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 text-white font-mono select-none">
        {phase === "countdown" && (
          <div className="text-center space-y-6 animate-pulse">
            <div className="text-zinc-500 text-xs tracking-[0.2em] uppercase">Biometric Initiation</div>
            <h3 className="text-2xl font-bold tracking-tight text-zinc-200">KEEP YOUR HAND ON THE SENSOR</h3>
            <div className="text-7xl font-black text-rose-500 drop-shadow-[0_0_30px_rgba(244,63,94,0.4)] transition-all">
              {countdown}
            </div>
          </div>
        )}

        {phase === "scanning" && (
          <div className="w-full max-w-md text-center space-y-8 flex flex-col items-center relative">
            <div className="w-48 h-48 rounded-3xl bg-zinc-950/80 border border-zinc-900 flex items-center justify-center relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)]">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <span className="text-5xl animate-bounce drop-shadow-[0_0_15px_rgba(244,63,94,0.3)]">❤️</span>
              <div 
                className="absolute left-0 right-0 h-[2px] bg-emerald-400 shadow-[0_0_15px_#10b981,0_0_30px_#10b981] z-10"
                style={{ animation: 'sweepUpDown 2.2s ease-in-out infinite' }}
              />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold tracking-widest uppercase text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                Analyzing Biometric Arrays...
              </h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                Processing raw photoplethysmography telemetry and core internal body thermal values. Do not remove your hand.
              </p>
            </div>

            <div className="text-xl font-bold text-zinc-400">
              Time Remaining: <span className="text-white font-mono text-2xl">{scanProgress}s</span>
            </div>
          </div>
        )}

        <style jsx global>{`
          @keyframes sweepUpDown {
            0% { top: 0%; opacity: 0.4; }
            50% { top: 100%; opacity: 1; }
            100% { top: 0%; opacity: 0.4; }
          }
        `}</style>
      </div>,
      document.body
    );
  };

  return (
    <>
      <GlassCard>
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xl">❤️</span>
            <h2 className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
              Biometric Telemetry
            </h2>
          </div>

          <button
            onClick={startHealthSequence}
            className="border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 active:scale-95 cursor-pointer text-[10px] font-mono tracking-widest uppercase rounded-lg px-3 py-1.5 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.05)]"
          >
            CHECK HEALTH
          </button>
        </div>

        <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-zinc-600 mb-2 px-1">
          <span>Metric Matrix</span>
          <div className="flex gap-12">
            <span className="w-16 text-right">Your Vital</span>
            <span className="w-20 text-right">Healthy Base</span>
          </div>
        </div>

        <div className="space-y-4">
          {metrics.map((item, index) => (
            <div key={index} className="flex justify-between items-center border-b border-white/[0.04] pb-2 last:border-none last:pb-0 px-1">
              <span className="text-sm text-zinc-400">{item.label}</span>
              <div className="flex items-center gap-12 font-mono">
                <div className="flex items-baseline gap-0.5 w-16 justify-end">
                  <span className={`text-xl transition-colors duration-500 ${item.getColor(item.value)}`}>
                    {item.value}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-sans">{item.unit}</span>
                </div>
                <span className="text-xs text-zinc-500 bg-zinc-900/40 border border-zinc-800/50 px-2 py-0.5 rounded-md w-20 text-center tracking-tight text-[11px]">
                  {item.normalRange}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-3 border-t border-white/[0.05] flex justify-between items-center">
          <span className="text-sm text-zinc-400">Health Assessment</span>
          <span className={`text-[10px] font-mono font-semibold px-3 py-1 rounded-full uppercase tracking-wider ${
            status === "Normal"
              ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
              : status === "Warning" || status === "Unknown"
              ? "text-amber-400 bg-amber-500/10 border border-amber-500/20"
              : "text-rose-400 bg-rose-500/10 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]"
          }`}>
            {status === "Normal" ? "🟢 Fine / Stable" : status === "Warning" ? "🟡 Action Advised" : `⚠️ ${status}`}
          </span>
        </div>
      </GlassCard>

      {renderOverlayPortal()}
    </>
  );
}