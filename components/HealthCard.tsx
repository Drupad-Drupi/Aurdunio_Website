// components/HealthCard.tsx
import GlassCard from "./GlassCard";

export default function HealthCard() {
  // Real-world dashboard state simulation
  const metrics = [
    {
      label: "Heart Rate",
      value: 100,
      unit: "bpm",
      // Rules: <60 or >100 is Red (Critical), 60-90 is Green (Normal), 91-100 is Yellow (Warning)
      getColor: (val: number) => {
        if (val < 60 || val > 100) return "text-rose-400 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.2)]";
        if (val > 90) return "text-amber-400 font-medium";
        return "text-emerald-400 font-light";
      }
    },
    {
      label: "SpO₂ Level",
      value: 98,
      unit: "%",
      // Rules: >=95% is Green (Normal), 90-94% is Yellow (Warning), <90% is Red (Critical)
      getColor: (val: number) => {
        if (val >= 95) return "text-emerald-400 font-light";
        if (val >= 90) return "text-amber-400 font-medium";
        return "text-rose-400 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.2)]";
      }
    },
    {
      label: "Body Temperature",
      value: 36.8,
      unit: "°C",
      // Rules: 36.1 - 37.2 is Green (Normal), 37.3 - 38.0 is Yellow, >38.0 or <36.0 is Red
      getColor: (val: number) => {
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