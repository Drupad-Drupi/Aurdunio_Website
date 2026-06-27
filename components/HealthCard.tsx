"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";
import GlassCard from "./GlassCard";

export default function HealthCard() {
  // 1. Initialize dynamic telemetry states
  const [heartRate, setHeartRate] = useState<number | "--">("--");
  const [spo2, setSpo2] = useState<number | "--">("--");
  const [bodyTemp, setBodyTemp] = useState<number | "--">("--");
  const [status, setStatus] = useState("Unknown");
  const [loading, setLoading] = useState(false);

  // 2. On-Demand Health check handler sequence (Replaces auto-polling interval loops)
  const checkHealth = async () => {
    setLoading(true);
    try {
      // Fixed: Added the missing /api route prefix to target the Flask route handler perfectly
      console.log("Triggering on-demand check:", `${API_BASE_URL}/api/health`);

      const res = await fetch(`${API_BASE_URL}/api/health`, {
        method: "POST",
      });

      console.log("POST Response Status:", res.status);

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      // Update states using explicit dataset payloads
      setHeartRate(data.heartRate ?? "--");
      setSpo2(data.spo2 ?? "--");
      setBodyTemp(data.bodyTemperature ?? data.bodyTemp ?? "--");
      setStatus(data.status ?? "Normal");
    } catch (error) {
      console.error("Manual biometric check failed:", error);
    } finally {
      setLoading(false);
    }
  };

  // 3. Inject live state values into the UI matrix with structural conditional styles
  const metrics = [
    {
      label: "Heart Rate",
      value: heartRate,
      unit: "bpm",
      // Threshold rules: <60 or >100 is Red, 60-90 is Green, 91-100 is Yellow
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
      // Threshold rules: >=95% is Green, 90-94% is Yellow, <90% is Red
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
      // Threshold rules: 36.1 - 37.2 is Green, 37.3 - 38.0 is Yellow, >38.0 or <36.0 is Red
      getColor: (val: number | "--") => {
        if (val === "--") return "text-zinc-500 font-light";
        if (val < 36.0 || val > 38.0) return "text-rose-400 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.2)]";
        if (val >= 37.3) return "text-amber-400 font-medium";
        return "text-emerald-400 font-light";
      }
    }
  ];

  return (
    <GlassCard>
      {/* Component Header with Trigger Control Button */}
      <div className="flex items-center justify-between gap-2 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xl">❤️</span>
          <h2 className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
            Biometric Telemetry
          </h2>
        </div>

        {/* On-demand Scan Trigger */}
        <button
          onClick={checkHealth}
          disabled={loading}
          className={`text-[10px] font-mono tracking-widest uppercase border rounded-lg px-3 py-1.5 transition-all flex items-center gap-2 ${
            loading
              ? "border-rose-500/20 bg-rose-500/5 text-rose-400/50 cursor-not-allowed"
              : "border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(244,63,94,0.05)]"
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-3 w-3 text-rose-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              ANALYZING...
            </>
          ) : (
            "CHECK HEALTH"
          )}
        </button>
      </div>

      {/* Telemetry Display Stack */}
      <div className="space-y-4">
        {metrics.map((item, index) => (
          <div 
            key={index} 
            className="flex justify-between items-baseline border-b border-white/[0.04] pb-2 last:border-none last:pb-0"
          >
            <span className="text-sm text-zinc-400">{item.label}</span>
            <div className="flex items-baseline gap-1 font-mono">
              <span className={`text-2xl transition-colors duration-500 ${item.getColor(item.value)}`}>
                {item.value}
              </span>
              <span className="text-xs text-zinc-500 font-sans">{item.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Status Indicators Layer */}
      <div className="mt-5 pt-3 border-t border-white/[0.05] flex justify-between items-center">
        <span className="text-sm text-zinc-400">
          Health Status
        </span>

        <span
          className={`text-sm font-semibold px-3 py-1 rounded-full uppercase tracking-wider text-[10px] ${
            status === "Normal"
              ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
              : status === "Warning" || status === "Unknown"
              ? "text-amber-400 bg-amber-500/10 border border-amber-500/20"
              : "text-rose-400 bg-rose-500/10 border border-rose-500/20"
          }`}
        >
          {status}
        </span>
      </div>
    </GlassCard>
  );
}