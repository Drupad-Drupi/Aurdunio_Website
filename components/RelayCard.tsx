// components/RelayCard.tsx
"use client";

import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/lib/config";
import GlassCard from "./GlassCard";

interface RelayState {
  studyLight: boolean;
  fan: boolean;
  charger: boolean;
  nightLamp: boolean;
}

export default function RelayCard() {
  // 1. Initialize state with explicit API payload keys matching the Flask backend
  const [relays, setRelays] = useState<RelayState>({
    studyLight: false,
    fan: false,
    charger: false,
    nightLamp: false,
  });

  // 2. Fetch initial global states from the pluralized endpoint on component mount
  useEffect(() => {
    fetch(`${API_BASE_URL}/relays`)
      .then((res) => res.json())
      .then(setRelays)
      .catch((err) =>
        console.error("Failed to fetch initial relay states:", err)
      );
  }, []);

  // 3. Toggle single relay state via payload-driven POST request
  async function toggleRelay(relay: keyof RelayState) {
    const newState = !relays[relay];

    try {
      const res = await fetch(
        `${API_BASE_URL}/relays`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            relay,
            state: newState,
          }),
        }
      );

      const data = await res.json();

      // Given your backend returns a confirmation block: {"success": true, "relay": "...", "state": ...}
      // Update our local tracking state object cleanly for that single entry
      if (data.success) {
        setRelays((prev) => ({
          ...prev,
          [data.relay]: data.state,
        }));
      }
    } catch (err) {
      console.error(`Failed to toggle relay: ${relay}`, err);
    }
  }

  // Helper function to turn camelCase keys into clean display labels
  const formatLabel = (key: string) => {
    return key.replace(/([A-Z])/g, " $1").trim();
  };

  return (
    <GlassCard>
      {/* Component Header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">⚡</span>
        <h2 className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
          Relay Actuators
        </h2>
      </div>

      {/* Grid Switch Interface */}
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(relays).map(([name, status]) => {
          const relayKey = name as keyof RelayState;
          
          return (
            <button
              key={name}
              onClick={() => toggleRelay(relayKey)}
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
                  {formatLabel(name)}
                </span>
                <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                  status ? "bg-emerald-400/20" : "bg-zinc-800"
                }`}>
                  {status ? "ON" : "OFF"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}