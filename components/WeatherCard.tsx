"use client";

import { useEffect, useState } from "react";
import GlassCard from "./GlassCard";

export default function WeatherCard() {
  const [weather, setWeather] = useState<any>(null);

  useEffect(() => {
    async function fetchWeather() {
      const res = await fetch("/api/weather");
      const data = await res.json();

      console.log(data);

      setWeather(data);
    }

    fetchWeather();

    const interval = setInterval(fetchWeather, 600000);

    return () => clearInterval(interval);
  }, []);

  function getIcon(code: number) {
    if ([0].includes(code)) return "☀️";
    if ([1, 2, 3].includes(code)) return "⛅";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 61, 63, 65].includes(code)) return "🌧️";
    if ([71, 73, 75].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";

    return "🌤️";
  }

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🌤️</span>

        <h2 className="text-xs uppercase tracking-wider text-zinc-400">
          7-Day Forecast
        </h2>
      </div>

      {!weather?.daily ? (
        <p>Loading weather...</p>
      ) : (
        <div className="space-y-3">

          {weather.daily.time.map(
            (day: string, index: number) => (
              <div
                key={day}
                className="flex justify-between items-center"
              >
                <span>
                  {new Date(day).toLocaleDateString(
                    "en-US",
                    { weekday: "short" }
                  )}
                </span>

                <span className="text-xl">
                  {getIcon(
                    weather.daily.weather_code[index]
                  )}
                </span>

                <span>
                  {Math.round(
                    weather.daily.temperature_2m_max[index]
                  )}°
                  /
                  {Math.round(
                    weather.daily.temperature_2m_min[index]
                  )}°
                </span>
              </div>
            )
          )}

        </div>
      )}
    </GlassCard>
  );
}