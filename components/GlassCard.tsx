// components/GlassCard.tsx
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export default function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div
      className={`
        relative overflow-hidden
        rounded-2xl
        border border-white/[0.08]
        bg-zinc-900/40 backdrop-blur-xl
        p-6
        shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]
        transition-all duration-300 ease-out
        hover:scale-[1.015]
        hover:border-white/[0.15]
        hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]
        ${className}
      `}
    >
      {/* Subtle top-left glare light reflection effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
      {children}
    </div>
  );
}