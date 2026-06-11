"use client";

import { useEffect, useState } from "react";
import GlassCard from "./GlassCard";

export default function ClockCard() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <GlassCard>
      <p className="text-6xl font-bold tracking-wider">
        {time.toLocaleTimeString()}
      </p>

      <p className="text-slate-300 mt-3">
        {time.toDateString()}
      </p>
    </GlassCard>
  );
}