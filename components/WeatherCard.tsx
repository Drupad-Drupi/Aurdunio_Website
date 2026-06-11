// components/WeatherCard.tsx
"use client";

import { useEffect, useState } from "react";
import GlassCard from "./GlassCard";

export default function WeatherCard() {
  const [weather, setWeather] = useState<any>(null);
  const [location, setLocation] = useState("Detecting...");

  useEffect(() => {
    async function fetchWeather(lat?: number, lon?: number) {
      try {
        let url = "/api/weather";

        if (lat && lon) {
          url += `?lat=${lat}&lon=${lon}`;
        }

        const res = await fetch(url);
        const data = await res.json();

        setWeather(data);
      } catch (error) {
        console.error(error);
      }
    }

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setLocation("Bengaluru");
          fetchWeather();
        },
        () => {
          setLocation("Bengaluru");
          fetchWeather();
        }
      );
    } else {
      setLocation("Bengaluru");
      fetchWeather();
    }
  }, []);

  function getIcon(code: number) {
    if (code === 0) return "SUNNY";
    if ([1, 2, 3].includes(code)) return "PARTLY CLOUDY";
    if ([61, 63, 65, 80, 81, 82].includes(code)) return "RAIN";
    if ([95, 96, 99].includes(code)) return "THUNDERSTORM";
    return "CLEAR";
  }

  if (!weather) {
    return (
      <GlassCard className="min-h-[400px] flex items-center justify-center">
        <div className="flex items-center gap-2 text-zinc-500 font-mono text-sm tracking-wider">
          <span className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse" />
          SYNCING ATMOSPHERIC CORE DATA...
        </div>
      </GlassCard>
    );
  }

  const umbrella = weather.hourly.precipitation_probability[0] > 50;

  return (
    <GlassCard className="min-h-[480px] flex flex-col justify-between">
      <div className="space-y-6">
        
        {/* Current Weather */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-zinc-400 font-semibold">
              Atmospheric Conditions
            </h2>
            <p className="text-sm font-mono text-zinc-300 font-bold bg-white/5 px-2 py-0.5 rounded">
              LOC: {location.toUpperCase()}
            </p>
          </div>

          <p className="text-6xl font-black tracking-tighter text-white font-mono drop-shadow-[0_0_20px_rgba(255,255,255,0.08)]">
            {Math.round(weather.current.temperature_2m)}°C
          </p>

          <p className={`mt-3 text-sm font-mono uppercase tracking-wide font-semibold ${umbrella ? "text-blue-400" : "text-emerald-400"}`}>
            {umbrella ? "Precipitation Warning: Take Umbrella" : "Optimal Conditions: No Umbrella Needed"}
          </p>
        </div>

        {/* 3-Hour Interval Predictions */}
        <div>
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-3 font-bold border-b border-white/5 pb-1">
            Short Range Interval Matrix
          </h3>
          <div className="space-y-3">
            {[0, 3, 6].map((index) => (
              <div
                key={index}
                className="flex justify-between items-center text-sm font-mono border-b border-white/[0.03] pb-2 last:border-none last:pb-0"
              >
                <span className="text-zinc-300 font-medium">
                  {new Date(weather.hourly.time[index]).toLocaleTimeString([], {
                    hour: "numeric",
                  })}
                </span>

                <span className="text-zinc-200 text-xs font-bold tracking-wider">
                  {getIcon(weather.hourly.weather_code[index])}
                </span>

                <span className="text-zinc-400">
                  PRECIP: {weather.hourly.precipitation_probability[index]}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 3-Day Forecast */}
        <div>
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-3 font-bold border-b border-white/5 pb-1">
            Extended Forecast Horizon
          </h3>
          <div className="space-y-3">
            {weather.daily.time.slice(0, 3).map((day: string, i: number) => (
              <div
                key={day}
                className="flex justify-between items-center text-sm font-mono"
              >
                <span className="text-zinc-300 font-medium">
                  {new Date(day).toLocaleDateString("en-US", {
                    weekday: "short",
                  }).toUpperCase()}
                </span>

                <span className="text-zinc-200 text-xs font-bold tracking-wider">
                  {getIcon(weather.daily.weather_code[i])}
                </span>

                <span className="text-zinc-400">
                  RAIN: {weather.daily.precipitation_probability_max[i]}%
                </span>

                <span className="text-white font-bold text-base">
                  {weather.daily.temperature_2m_max[i]}°
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </GlassCard>
  );
}