// components/HealthCard.tsx
"use client";

import { useState, useEffect } from "react";
import GlassCard from "./GlassCard";

export default function HealthCard() {
  // 1. Initialize dynamic states
  const [heartRate, setHeartRate] = useState<number | "--">("--");
  const [spo2, setSpo2] = useState<number | "--">("--");
  const [bodyTemp, setBodyTemp] = useState<number | "--">(36.8); // Keeping as fallback or template placeholder

  // 2. Fetch biometric data on a 5-second polling interval
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/health");
        const data = await res.json();

        setHeartRate(data.heartRate);
        setSpo2(data.spo2);
        if (data.bodyTemp) setBodyTemp(data.bodyTemp);
      } catch (error) {
        console.error("Failed to fetch health data:", error);
      }
    }

    fetchData();

    const interval = setInterval(fetchData, 5000);

    return () => clearInterval(interval);
  }, []);

  // 3. Inject live state values into the metrics matrix
  const metrics = [
    {
      label: "Heart Rate",
      value: heartRate,
      unit: "bpm",
      // Rules: <60 or >100 is Red, 60-90 is Green, 91-100 is Yellow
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
      // Rules: >=95% is Green, 90-94% is Yellow, <90% is Red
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
      // Rules: 36.1 - 37.2 is Green, 37.3 - 38.0 is Yellow, >38.0 or <36.0 is Red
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
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">❤️</span>
        <h2 className="text-lg font-medium tracking-wide text-zinc-400 uppercase text-xs">
          Biometric Telemetry
        </h2>
      </div>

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
    </GlassCard>
  );
}