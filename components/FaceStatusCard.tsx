"use client";

import { useEffect, useState } from "react";
import GlassCard from "./GlassCard";

export default function FaceStatusCard() {
  const [isRecognized, setIsRecognized] = useState(false);
  const [userName, setUserName] = useState("Guest");

  useEffect(() => {
    async function fetchData() {
      const res = await fetch("/api/face");
      const data = await res.json();

      setIsRecognized(data.detected);
      setUserName(data.name);
    }

    fetchData();

    const interval = setInterval(fetchData, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">👤</span>

        <h2 className="text-lg font-medium tracking-wide text-zinc-400 uppercase text-xs">
          Biometric Status
        </h2>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-white/[0.04] pb-2">
          <span className="text-sm text-zinc-400">Face Scanner</span>

          <span
            className={`flex items-center gap-1.5 text-sm font-medium ${
              isRecognized ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full animate-pulse ${
                isRecognized ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />

            {isRecognized ? "Detected" : "Searching"}
          </span>
        </div>

        <div className="flex justify-between items-center border-b border-white/[0.04] pb-2">
          <span className="text-sm text-zinc-400">System Mode</span>

          <span className="text-sm font-medium font-mono text-zinc-300">
            {isRecognized ? "Authenticated" : "Guest Sandbox"}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-zinc-400">Current Session</span>

          <span className="text-sm font-bold tracking-wider text-cyan-400 font-mono">
            {userName.toUpperCase()}
          </span>
        </div>
      </div>
    </GlassCard>
  );
}