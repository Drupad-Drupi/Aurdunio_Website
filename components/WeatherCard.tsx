import GlassCard from "./GlassCard";

export default function WeatherCard() {
  return (
    <GlassCard>
      <h2 className="text-2xl font-semibold mb-4">
        🌤 Weather
      </h2>

      <p className="text-5xl font-bold">
        28°
      </p>

      <p className="text-lg text-slate-300 mt-2">
        Sunny • Bengaluru
      </p>
    </GlassCard>
  );
}