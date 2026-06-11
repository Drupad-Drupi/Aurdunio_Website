// components/FaceStatusCard.tsx
import GlassCard from "./GlassCard";

export default function FaceStatusCard() {
  const isRecognized = false;
  const userName = "Guest";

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
          <span className="flex items-center gap-1.5 text-emerald-400 text-sm font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Active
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