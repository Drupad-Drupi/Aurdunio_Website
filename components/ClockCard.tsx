// components/ClockCard.tsx
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import GlassCard from "./GlassCard";

// Secure Client Initialization with Fallbacks for Vercel Build Phase Safety
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ijctijpvahlaaekednrv.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey || "build-safe-dummy-key");

const INDIAN_HOLIDAYS: Record<string, string> = {
  "01-01": "New Year's Day",
  "01-14": "Makar Sankranti / Pongal",
  "01-26": "Republic Day",
  "03-03": "Holi",
  "04-02": "Mahavir Jayanti",
  "04-03": "Good Friday",
  "04-14": "Dr. Ambedkar Jayanti",
  "05-01": "May Day / Labour Day",
  "05-02": "Budha Purnima",
  "08-15": "Independence Day",
  "09-04": "Janmashtami",
  "10-02": "Mahatma Gandhi Jayanti",
  "10-20": "Dussehra (Vijayadashami)",
  "11-08": "Diwali (Deepavali)",
  "11-24": "Guru Nanak Jayanti",
  "12-25": "Christmas Day",
};

export default function ClockCard() {
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());
  const [is24Hour, setIs24Hour] = useState(false);
  
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const [schedules, setSchedules] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);

    const savedFormat = localStorage.getItem("reflect_clock_format");
    if (savedFormat === "24H") {
      setIs24Hour(true);
    }

    return () => clearInterval(timer);
  }, []);

  // Hybrid Real-Time & Background Sync Engine for Mobile/iPad Stability
  useEffect(() => {
    let isMounted = true;

    async function loadSchedules() {
      try {
        const { data, error } = await supabase
          .from("schedules")
          .select("*");

        if (error) throw error;
        if (isMounted) setSchedules(data || []);
      } catch (err) {
        console.error("Error executing schedules fetch:", err);
      }
    }

    loadSchedules();

    // Strategy A: Instant WebSockets for Desktop/Active states
    const channel = supabase
      .channel("schedule_updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "schedules",
        },
        () => {
          loadSchedules();
        }
      )
      .subscribe();

    // Strategy B: Passive 3-Second Fallback Interval Loop for iOS/Safari Mobile Sleep Rules
    const mobileSyncFallback = setInterval(() => {
      loadSchedules();
    }, 3000);

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
      clearInterval(mobileSyncFallback);
    };
  }, []);

  const toggleFormat = () => {
    setIs24Hour((prev) => {
      const nextState = !prev;
      localStorage.setItem("reflect_clock_format", nextState ? "24H" : "12H");
      return nextState;
    });
  };

  const handlePrevMonth = () => {
    setCurrentMonth((prev) => {
      if (prev === 0) {
        setCurrentYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => {
      if (prev === 11) {
        setCurrentYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (Math.abs(distance) > 50) {
      if (distance > 0) handleNextMonth();
      if (distance < 0) handlePrevMonth();
    }
    setTouchStart(null);
    setTouchEnd(null);
  };

  if (!mounted) {
    return (
      <GlassCard className="h-full flex flex-col justify-center items-center">
        <div className="animate-pulse flex flex-col items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <p className="text-sm font-mono text-zinc-400 tracking-widest uppercase font-bold">Initializing Matrix...</p>
        </div>
      </GlassCard>
    );
  }

  const formatTime = () => {
    if (is24Hour) return time.toLocaleTimeString("en-US", { hour12: false });
    return time.toLocaleTimeString("en-US", { hour12: true });
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayNamesShort = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const calendarDays = [];
  for (let i = 0; i < firstDayIndex; i++) calendarDays.push(null);
  for (let d = 1; d <= totalDaysInMonth; d++) calendarDays.push(d);

  const today = new Date();
  const isCurrentMonthView = today.getFullYear() === currentYear && today.getMonth() === currentMonth;

  const todayString = new Date().toISOString().split("T")[0];
  const todaySchedules = schedules.filter((s: any) => s.schedule_date === todayString);

  return (
    <GlassCard className="flex flex-col justify-between h-full max-h-full overflow-hidden select-none p-5">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-zinc-400 font-bold">Chronos Core Sync</h2>
          <button
            onClick={toggleFormat}
            className="text-xs font-mono tracking-wider px-3 py-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:text-white transition-all"
          >
            SYSTEM FORMAT: <span className="text-cyan-400 font-black">{is24Hour ? "24H" : "12H"}</span>
          </button>
        </div>

        <div className="mb-2">
          <p className="text-5xl font-black tracking-tight font-mono text-white">{formatTime()}</p>
          <p className="text-sm font-mono text-zinc-300 tracking-wide mt-2 font-medium">
            {time.toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase()}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/[0.06] touch-pan-y" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
        <div className="flex justify-between items-center mb-3">
          <span className="text-base font-bold text-zinc-100">
            {monthNames[currentMonth].toUpperCase()} <span className="text-zinc-400 font-mono font-light text-sm ml-1">{currentYear}</span>
          </span>
          <div className="flex gap-1.5">
            <button onClick={handlePrevMonth} className="p-2 rounded bg-white/[0.03] border border-white/[0.06] text-zinc-300 hover:text-white text-xs">◀</button>
            <button onClick={handleNextMonth} className="p-2 rounded bg-white/[0.03] border border-white/[0.06] text-zinc-300 hover:text-white text-xs">▶</button>
          </div>
        </div>

        <div className="grid grid-cols-7 text-center mb-2">
          {dayNamesShort.map((day, idx) => (
            <span key={idx} className="text-xs font-mono uppercase tracking-widest font-black text-zinc-500">{day}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-sm">
          {calendarDays.map((day, index) => {
            if (day === null) return <div key={`empty-${index}`} className="p-2" />;

            const mm = String(currentMonth + 1).padStart(2, "0");
            const dd = String(day).padStart(2, "0");
            const holidayKey = `${mm}-${dd}`;
            const holidayName = INDIAN_HOLIDAYS[holidayKey];
            const isToday = isCurrentMonthView && today.getDate() === day;

            const currentDate = `${currentYear}-${mm}-${dd}`;
            const daySchedules = schedules.filter((s: any) => s.schedule_date === currentDate);

            return (
              <div key={`day-${day}`} className="relative group p-0.5">
                <div
                  className={`w-8 h-8 flex items-center justify-center rounded-lg mx-auto text-xs font-bold transition-all
                    ${isToday 
                      ? "bg-cyan-500/20 text-cyan-400 font-black ring-1 ring-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.3)]" 
                      : holidayName 
                      ? "bg-rose-500/20 text-rose-400 font-black"
                      : "text-zinc-300 hover:bg-white/[0.06]"
                    }
                  `}
                >
                  {day}
                </div>

                {daySchedules.length > 0 && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.6)] animate-pulse" />
                  </div>
                )}

                {holidayName && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 hidden group-hover:block z-50 w-max max-w-[200px]">
                    <div className="bg-zinc-950/95 text-xs border border-rose-500/40 text-rose-200 px-3 py-2 rounded-lg backdrop-blur-md">
                      {holidayName}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 border-t border-white/10 pt-4 flex-1 flex flex-col min-h-0">
        <h3 className="font-semibold text-sm mb-2 shrink-0">Today's Schedule</h3>
        <div className="overflow-y-auto flex-1 pr-1 scrollbar-none min-h-0">
          {todaySchedules.length === 0 ? (
            <p className="text-zinc-500 text-xs italic font-mono">No actions assigned for today</p>
          ) : (
            <div className="space-y-1.5">
              {todaySchedules.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center text-xs py-1.5 border-b border-white/[0.03] last:border-0">
                  <span className="text-zinc-300 truncate max-w-[170px] font-mono">{item.title}</span>
                  <span className="text-cyan-400 font-mono font-bold tracking-wider shrink-0 ml-2">{item.schedule_time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}