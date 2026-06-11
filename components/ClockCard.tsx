"use client";

import { useEffect, useState } from "react";
import GlassCard from "./GlassCard";

export default function ClockCard() {
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    setMounted(true);

    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!mounted) {
    return (
      <GlassCard>
        <p className="text-6xl font-bold">
          --:--:--
        </p>

        <p>Loading...</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard>
      <p className="text-6xl font-bold tracking-wider">
        {time.toLocaleTimeString()}
      </p>

      <p className="mt-2 text-zinc-400">
        {time.toDateString()}
      </p>
    </GlassCard>
  );
}