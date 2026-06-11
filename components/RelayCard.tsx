// components/RelayCard.tsx
"use client";

import { useState } from "react";
import GlassCard from "./GlassCard";

export default function RelayCard() {
  const [devices, setDevices] = useState({
    light: false,
    fan: false,
    socket: false,
    spare: false,
  });

  const toggle = (device: keyof typeof devices) => {
    setDevices((prev) => ({
      ...prev,
      [device]: !prev[device],
    }));
  };

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">⚡</span>
        <h2 className="text-lg font-medium tracking-wide text-zinc-400 uppercase text-xs">
          Relay Actuators
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {Object.entries(devices).map(([name, status]) => (
          <button
            key={name}
            onClick={() => toggle(name as keyof typeof devices)}
            className={`flex flex-col justify-between items-start p-3 rounded-xl border transition-all duration-200 text-left ${
              status
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                : "bg-white/[0.02] border-white/[0.05] text-zinc-400 hover:bg-white/[0.05]"
            }`}
          >
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
              {name}
            </span>
            <div className="flex items-center justify-between w-full">
              <span className="text-sm font-semibold text-white capitalize">
                {name}
              </span>
              <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                status ? "bg-emerald-400/20" : "bg-zinc-800"
              }`}>
                {status ? "ON" : "OFF"}
              </span>
            </div>
          </button>
        ))}
      </div>
    </GlassCard>
  );
}