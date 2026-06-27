// components/FaceStatusCard.tsx
"use client";

import { useEffect, useState } from "react";
import GlassCard from "./GlassCard";
import { API_BASE_URL } from "@/lib/config";

export default function FaceStatusCard() {
  const [isRecognized, setIsRecognized] = useState(false);
  const [userName, setUserName] = useState("Guest");

  useEffect(() => {
    async function fetchData() {
      try {
           const res = await fetch(
            `${API_BASE_URL}/api/camera`
          );

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();

        // Map Flask boolean logic safely
        setIsRecognized(data.faceDetected);
        
        setUserName(
          data.faceDetected ? "Drupad" : "Guest"
        );

      } catch (error) {
        console.error("Camera fetch failed:", error);

        // Fallback baseline states on failure or disconnect
        setIsRecognized(false);
        setUserName("Guest");
      }
    }

    // Initial load execution on component mount
    fetchData();

    // Setup real-time polling every 5 seconds
    const interval = setInterval(fetchData, 5000);

    // Clean up interval on component unmount to prevent memory leaks
    return () => clearInterval(interval);
  }, []);

  return (
    <GlassCard>
      {/* Component Header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">👤</span>
        <h2 className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
          Biometric Status
        </h2>
      </div>

      {/* Camera & Recognition Stack */}
      <div className="space-y-4">
        {/* Face Scanner Status Indicator Row */}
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

        {/* System Mode Context Row */}
        <div className="flex justify-between items-center border-b border-white/[0.04] pb-2">
          <span className="text-sm text-zinc-400">System Mode</span>

          <span className="text-sm font-medium font-mono text-zinc-300">
            {isRecognized ? "Authenticated" : "Guest Sandbox"}
          </span>
        </div>

        {/* Identity Token Display Row */}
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