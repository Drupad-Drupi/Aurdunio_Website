// components/ClockCard.tsx
"use client";

import { useEffect, useState } from "react";
import GlassCard from "./GlassCard";

// Comprehensive Indian Government Gazetted Holiday Registry (2026 Reference Schedule)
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
  // Hydration safety & initialization triggers
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());
  const [is24Hour, setIs24Hour] = useState(false);
  
  // Calendar View Control States
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth()); // 0-indexed

  // Touch & Swipe Gesture Coordinate Tracking
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
    
    // Core Clock Tick Engine Execution Loop
    const timer = setInterval(() => setTime(new Date()), 1000);

    // Sync Preferred Time Metrics from Hardware Client Store
    const savedFormat = localStorage.getItem("reflect_clock_format");
    if (savedFormat === "24H") {
      setIs24Hour(true);
    }

    return () => clearInterval(timer);
  }, []);

  // Format Toggle Controller
  const toggleFormat = () => {
    setIs24Hour((prev) => {
      const nextState = !prev;
      localStorage.setItem("reflect_clock_format", nextState ? "24H" : "12H");
      return nextState;
    });
  };

  // Navigational Array Functions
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

  // React Pure Touch Event Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isSignificantSwipe = Math.abs(distance) > 50; // Minimum threshold px

    if (isSignificantSwipe) {
      if (distance > 0) handleNextMonth(); // Swiped Left -> Ahead
      if (distance < 0) handlePrevMonth(); // Swiped Right -> Back
    }
    
    // Clean memory registries
    setTouchStart(null);
    setTouchEnd(null);
  };

  // Prevent compilation hydration mismatches across server/client lines
  if (!mounted) {
    return (
      <GlassCard className="min-h-[460px] flex flex-col justify-center items-center">
        <div className="animate-pulse flex flex-col items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <p className="text-sm font-mono text-zinc-400 tracking-widest uppercase font-bold">Initializing Chronos Matrix...</p>
        </div>
      </GlassCard>
    );
  }

  // --- Chronos Clock Formatter Logic ---
  const formatTime = () => {
    if (is24Hour) {
      return time.toLocaleTimeString("en-US", { hour12: false });
    }
    return time.toLocaleTimeString("en-US", { hour12: true });
  };

  // --- Calendar Generator Computations ---
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayNamesShort = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const calendarDays = [];
  // Build padding cells for preceding month spaces
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }
  // Populate current active day units
  for (let d = 1; d <= totalDaysInMonth; d++) {
    calendarDays.push(d);
  }

  // Live Current Match Checkers
  const today = new Date();
  const isCurrentMonthView = today.getFullYear() === currentYear && today.getMonth() === currentMonth;

  return (
    <GlassCard className="flex flex-col justify-between min-h-[480px] select-none">
      
      {/* Top Section: System Header, Engine Clock, Configuration Control */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-zinc-400 font-bold">
              Chronos Core Sync
            </h2>
          </div>
          {/* 12H/24H Hardware Toggle Switch Button */}
          <button
            onClick={toggleFormat}
            className="text-xs font-mono tracking-wider px-3 py-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:text-white hover:bg-white/[0.08] active:scale-95 transition-all font-semibold"
          >
            SYSTEM FORMAT: <span className="text-cyan-400 font-black">{is24Hour ? "24H" : "12H"}</span>
          </button>
        </div>

        {/* Dynamic Numerical Time Engine Output Display */}
        <div className="mb-2">
          <p className="text-5xl font-black tracking-tight font-mono text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.08)]">
            {formatTime()}
          </p>
          <p className="text-sm font-mono text-zinc-300 tracking-wide mt-2 font-medium">
            {time.toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase()}
          </p>
        </div>
      </div>

      {/* Embedded High-Fidelity Monthly Interactive Grid Interface */}
      <div 
        className="mt-5 pt-5 border-t border-white/[0.06] touch-pan-y"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Navigation Deck Layer */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-base font-bold tracking-wide text-zinc-100">
            {monthNames[currentMonth].toUpperCase()} <span className="text-zinc-400 font-mono font-light text-sm ml-1">{currentYear}</span>
          </span>
          <div className="flex gap-1.5">
            <button 
              onClick={handlePrevMonth}
              className="p-2 rounded bg-white/[0.03] border border-white/[0.06] text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-all text-xs font-bold"
              title="Previous Month"
            >
              ◀
            </button>
            <button 
              onClick={handleNextMonth}
              className="p-2 rounded bg-white/[0.03] border border-white/[0.06] text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-all text-xs font-bold"
              title="Next Month"
            >
              ▶
            </button>
          </div>
        </div>

        {/* Calendar Day Labels Grid Headers */}
        <div className="grid grid-cols-7 text-center mb-2">
          {dayNamesShort.map((day, idx) => (
            <span key={idx} className="text-xs font-mono uppercase tracking-widest font-black text-zinc-500">
              {day}
            </span>
          ))}
        </div>

        {/* Days Cellular Structure Matrix */}
        <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-sm">
          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="p-2" />;
            }

            // String keys for cross-referencing holiday matches
            const mm = String(currentMonth + 1).padStart(2, "0");
            const dd = String(day).padStart(2, "0");
            const holidayKey = `${mm}-${dd}`;
            const holidayName = INDIAN_HOLIDAYS[holidayKey];

            const isToday = isCurrentMonthView && today.getDate() === day;

            return (
              <div key={`day-${day}`} className="relative group p-0.5">
                <div
                  className={`
                    w-8 h-8 flex items-center justify-center rounded-lg mx-auto text-xs font-bold transition-all duration-200
                    ${isToday 
                      ? "bg-cyan-500/20 text-cyan-400 font-black ring-1 ring-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.4)]" 
                      : holidayName 
                      ? "bg-rose-500/20 text-rose-400 font-black border border-rose-500/30"
                      : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    }
                  `}
                >
                  {day}
                </div>

                {/* Holiday Overlay Tooltip Popup Anchor */}
                {holidayName && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 hidden group-hover:block z-50 w-max max-w-[200px]">
                    <div className="bg-zinc-950/95 text-xs border border-rose-500/40 text-rose-200 font-sans px-3 py-2 rounded-lg shadow-2xl backdrop-blur-md">
                      <div className="font-black border-b border-rose-500/20 pb-1 mb-1 text-rose-400 uppercase tracking-wider text-[10px]">
                        National Holiday
                      </div>
                      {holidayName}
                    </div>
                    {/* Tooltip caret down anchor pointing layout decoration */}
                    <div className="w-2 h-2 bg-zinc-950 border-r border-b border-rose-500/40 rotate-45 mx-auto -mt-1" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </GlassCard>
  );
}