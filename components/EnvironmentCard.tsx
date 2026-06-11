// components/EnvironmentCard.tsx
import GlassCard from "./GlassCard";

export default function EnvironmentCard() {
  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🌿</span>
        <h2 className="text-lg font-medium tracking-wide text-zinc-400 uppercase text-xs">
          Environment
        </h2>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-baseline border-b border-white/[0.04] pb-2">
          <span className="text-sm text-zinc-400">Room Temperature</span>
          <span className="text-2xl font-light text-white font-mono">27°C</span>
        </div>

        <div className="flex justify-between items-baseline border-b border-white/[0.04] pb-2">
          <span className="text-sm text-zinc-400">Humidity</span>
          <span className="text-2xl font-light text-blue-400 font-mono">62%</span>
        </div>

        <div className="flex justify-between items-baseline">
          <span className="text-sm text-zinc-400">Air Quality</span>
          <span className="text-base font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs">
            Good
          </span>
        </div>
      </div>
    </GlassCard>
  );
}