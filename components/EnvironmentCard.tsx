// components/EnvironmentCard.tsx
"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/config";
import GlassCard from "./GlassCard";

export default function EnvironmentCard() {
  // 1. Initialize dynamic environment telemetry states
  const [temperature, setTemperature] = useState<number | "--">("--");
  const [humidity, setHumidity] = useState<number | "--">("--");
  const [airQuality, setAirQuality] = useState<string>("Loading...");

  // 2. Fetch environmental sensor data on a 5-second polling interval
  useEffect(() => {
    async function fetchSensorData() {
      try {
        // FIXED: Added the missing /api route prefix to target the Flask route handler perfectly
        const res = await fetch(`${API_BASE_URL}/api/environment`);

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();

        setTemperature(data.temperature ?? "--");
        setHumidity(data.humidity ?? "--");
        // FIXED: Changed from data.airQuality to data.airStatus to match Python backend
        setAirQuality(data.airStatus ?? "Unknown");

      } catch (error) {
        console.error("Environment fetch failed:", error);

        // UI Reset Fallbacks on Server Drop / Error State
        setTemperature("--");
        setHumidity("--");
        setAirQuality("Error");
      }
    }

    // Initial load execution on component mount
    fetchSensorData();

    // Setup real-time polling every 5 seconds
    const interval = setInterval(fetchSensorData, 5000);

    // Clean up interval on component unmount to prevent memory leaks
    return () => clearInterval(interval);
  }, []);

  // 3. Status display color selector logic for UI rendering
  const getAirQualityColor = (status: string) => {
    // FIXED: Updated case matches to explicitly parse the backend responses ("clean air" / "gas detected")
    switch (status.toLowerCase()) {
      case "clean air":
      case "good":
      case "optimal":
        return "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20";
      case "moderate":
      case "warning":
        return "text-amber-400 bg-amber-500/10 border border-amber-500/20";
      case "gas detected":
      case "poor":
      case "danger":
      case "error":
      case "sensor error":
        return "text-rose-400 bg-rose-500/10 border border-rose-500/20";
      default:
        return "text-zinc-400 bg-zinc-500/10 border border-zinc-500/20";
    }
  };

  return (
    <GlassCard>
      {/* Component Header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🌿</span>
        <h2 className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
          Environment Telemetry
        </h2>
      </div>

      {/* Sensor Display Stack */}
      <div className="space-y-4">
        {/* Temperature Metrics Data Row */}
        <div className="flex justify-between items-baseline border-b border-white/[0.04] pb-2">
          <span className="text-sm text-zinc-400">Temperature</span>
          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-2xl font-light text-zinc-200">
              {temperature}
            </span>
            <span className="text-xs text-zinc-500 font-sans">°C</span>
          </div>
        </div>

        {/* Humidity Metrics Data Row */}
        <div className="flex justify-between items-baseline border-b border-white/[0.04] pb-2">
          <span className="text-sm text-zinc-400">Humidity</span>
          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-2xl font-light text-zinc-200">
              {humidity}
            </span>
            <span className="text-xs text-zinc-500 font-sans">%</span>
          </div>
        </div>

        {/* Air Quality Condition Pill Status Indicator Row */}
        <div className="pt-1 flex justify-between items-center">
          <span className="text-sm text-zinc-400">Air Quality</span>
          <span
            className={`text-[10px] font-semibold px-3 py-1 rounded-full uppercase tracking-wider transition-colors duration-500 ${getAirQualityColor(
              airQuality
            )}`}
          >
            {airQuality}
          </span>
        </div>
      </div>
    </GlassCard>
  );
}