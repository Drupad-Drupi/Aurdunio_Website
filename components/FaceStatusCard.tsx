// components/FaceStatusCard.tsx
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import GlassCard from "./GlassCard";

// Initialize Frontend Supabase Client securely
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function FaceStatusCard() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) {
      setStatusMessage({ type: "error", text: "Please provide all scheduling values." });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const { error } = await supabase.from("schedules").insert({
        title,
        schedule_date: date,
        schedule_time: time,
      });

      if (error) throw error;

      // Reset form variables
      setTitle("");
      setDate("");
      setTime("");
      setStatusMessage({ type: "success", text: "Schedule successfully posted to database!" });
      
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      console.error("Database submission error:", err);
      setStatusMessage({ type: "error", text: err.message || "Failed to submit entry." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GlassCard className="flex flex-col justify-between min-h-[480px] select-none">
      <div>
        {/* Identity Section Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-zinc-400 font-bold">
              Reflect AI
            </h2>
            <p className="text-xl font-black text-white mt-1 tracking-wide">
              Schedule Maker
            </p>
          </div>
          <span className="text-xl p-2 bg-cyan-500/10 rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
            ✍️
          </span>
        </div>

        {/* Input Pipeline Control Form */}
        <form onSubmit={handleAddSchedule} className="space-y-4">
          {/* Title Field Input Block */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter schedule item..."
              className="w-full bg-white/[0.02] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 transition-all font-mono"
            />
          </div>

          {/* Date Calendar Entry Field */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white/[0.02] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 transition-all font-mono [color-scheme:dark]"
            />
          </div>

          {/* Clock Time Target Field */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Time
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-white/[0.02] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 transition-all font-mono [color-scheme:dark]"
            />
          </div>

          {/* Operation Status Messages Toast Block */}
          {statusMessage && (
            <div
              className={`text-xs font-mono p-2.5 rounded-md border transition-all ${
                statusMessage.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : "bg-rose-500/10 border-rose-500/20 text-rose-400"
              }`}
            >
              {statusMessage.type === "success" ? "✓ " : "⚠️ "}
              {statusMessage.text}
            </div>
          )}

          {/* Action Core Submission Button Trigger */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 font-mono text-xs uppercase tracking-widest font-black py-3 rounded-lg border border-cyan-400/30 bg-cyan-400/10 text-cyan-400 hover:bg-cyan-400/20 hover:border-cyan-400/50 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none transition-all shadow-[0_0_15px_rgba(34,211,238,0.05)]"
          >
            {isSubmitting ? "Syncing..." : "+ Add Schedule"}
          </button>
        </form>
      </div>

      {/* System Status Metrics Footer Layout */}
      <div className="mt-6 border-t border-white/[0.04] pt-4 flex items-center justify-between text-[10px] font-mono tracking-widest text-zinc-500 uppercase font-bold">
        <span>Cloud Pipeline</span>
        <span className="flex items-center gap-1.5 text-cyan-400 font-black">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
          Ready
        </span>
      </div>
    </GlassCard>
  );
}