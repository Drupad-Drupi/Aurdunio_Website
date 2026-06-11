// components/StudentCard.tsx
import GlassCard from "./GlassCard";

export default function StudentCard() {
  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">📚</span>
        <h2 className="text-lg font-medium tracking-wide text-zinc-400 uppercase text-xs">
          Academic Matrix
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl flex flex-col justify-between">
          <span className="text-xs text-zinc-400">Today's Classes</span>
          <span className="text-2xl font-light font-mono mt-1 text-white">3</span>
        </div>

        <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl flex flex-col justify-between">
          <span className="text-xs text-zinc-400">Assignments Due</span>
          <span className="text-2xl font-light font-mono mt-1 text-yellow-400">2</span>
        </div>

        <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl flex flex-col justify-between">
          <span className="text-xs text-zinc-400">Next Exam Horizon</span>
          <span className="text-xl font-medium font-mono mt-1 text-rose-400">5 Days</span>
        </div>

        <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex flex-col justify-between">
          <span className="text-xs text-emerald-500/70">Daily Target</span>
          <span className="text-sm font-bold tracking-wider text-emerald-400 uppercase mt-2">
            Complete
          </span>
        </div>
      </div>
    </GlassCard>
  );
}