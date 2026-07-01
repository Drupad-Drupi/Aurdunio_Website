'use client';

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { API_BASE_URL } from "@/lib/config";
import SmartMirror from '@/components/SmartMirror';
import ClockCard from "../components/ClockCard";
import WeatherCard from "../components/WeatherCard";
import HealthCard from "../components/HealthCard";
import EnvironmentCard from "../components/EnvironmentCard";
import NewsCard from "../components/NewsCard";
import FaceStatusCard from "../components/FaceStatusCard";
import RelayCard from "../components/RelayCard";
import AIOrb from "../components/AIOrb";
import GlassCard from "../components/GlassCard";
import AttendanceCard from "../components/AttendanceCard";

export default function Home() {
  const router = useRouter();
  
  // ── SCREEN SLEEP ENGINE STATE & TRACKERS ──
  const [sleeping, setSleeping] = useState(false);
  const lastActivity = useRef<number>(Date.now());
  const previousMotion = useRef<boolean>(false);

  // ── DASHBOARD NAVIGATION SYSTEM ──
  const [viewState, setViewState] = useState<'mirror' | 'dashboard'>('mirror');
  const touchStartY = useRef<number | null>(null);
  const dashboardContainerRef = useRef<HTMLDivElement>(null);

  // ── GLOBAL REGISTRATION MODAL MANAGEMENT ──
  const [attendanceStatus, setAttendanceStatus] = useState<string | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regName, setRegName] = useState("");
  const [regUsn, setRegUsn] = useState("");
  const [regStep, setRegStep] = useState<"form" | "scanning" | "success">("form");
  const [scannedUid, setScannedUid] = useState("");

  useEffect(() => {
    const resetTimer = () => {
      lastActivity.current = Date.now();
      setSleeping(false);
    };

    const handleUserInteraction = () => {
      resetTimer();
    };

    window.addEventListener("pointerdown", handleUserInteraction);
    window.addEventListener("keydown", handleUserInteraction);
    window.addEventListener("mousemove", handleUserInteraction);

    // PIR Sensor Polling
    const motionPollInterval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/motion`);
        const data = await res.json();
        if (data.success) {
          if (data.motion && !previousMotion.current) {
            resetTimer();
          }
          previousMotion.current = data.motion;
        }
      } catch (err) {
        console.error("PIR Sensor backend poll error:", err);
      }
    }, 1000);

    // Inactivity Watchdog
    const inactivityCheckInterval = setInterval(() => {
      if (Date.now() - lastActivity.current > 30000) {
        setSleeping(true);
      }
    }, 1000);

    // ── GESTURE ENGINE (WHEEL & SCROLL) ──
    const handleWheel = (e: WheelEvent) => {
      if (sleeping || showRegisterModal) return; // Freeze slide actions if modal registration is active

      if (viewState === 'mirror') {
        if (e.deltaY > 30) {
          setViewState('dashboard');
          resetTimer();
        }
      } else if (viewState === 'dashboard') {
        const container = dashboardContainerRef.current;
        if (!container) return;

        if (container.scrollTop === 0 && e.deltaY < -30) {
          setViewState('mirror');
          resetTimer();
        }
        
        const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 1;
        if (isAtBottom && e.deltaY > 30) {
          setViewState('mirror');
          resetTimer();
        }
      }
    };

    // ── GESTURE ENGINE (TOUCH / SWIPE) ──
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartY.current === null || sleeping || showRegisterModal) return;
      
      const currentY = e.touches[0].clientY;
      const diffY = touchStartY.current - currentY;

      if (viewState === 'mirror') {
        if (diffY > 50) {
          setViewState('dashboard');
          resetTimer();
          touchStartY.current = null;
        }
      } else if (viewState === 'dashboard') {
        const container = dashboardContainerRef.current;
        if (!container) return;

        if (container.scrollTop === 0 && diffY < -50) {
          setViewState('mirror');
          resetTimer();
          touchStartY.current = null;
        }

        const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 1;
        if (isAtBottom && diffY > 50) {
          setViewState('mirror');
          resetTimer();
          touchStartY.current = null;
        }
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleUserInteraction);
      window.removeEventListener("keydown", handleUserInteraction);
      window.removeEventListener("mousemove", handleUserInteraction);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      clearInterval(motionPollInterval);
      clearInterval(inactivityCheckInterval);
    };
  }, [viewState, sleeping, showRegisterModal]);

  const handleRegisterFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegStep("scanning");
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/students/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, usn: regUsn }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setScannedUid(data.uid);
        setRegStep("success");
        
        setTimeout(() => {
          setShowRegisterModal(false);
          setRegName("");
          setRegUsn("");
          setRegStep("form");
          setAttendanceStatus(`🎉 ${regName} registered successfully!`);
        }, 2500);
      } else {
        alert(`Error: ${data.message || "Hardware execution failed."}`);
        setRegStep("form");
      }
    } catch (err) {
      alert("Registration failed. Make sure backend is running.");
      setRegStep("form");
    }
  };

  const handleWakeGesture = () => {
    setSleeping(false);
    lastActivity.current = Date.now();
  };

  const transitionConfig = {
    duration: 0.6,
    ease: [0.16, 1, 0.3, 1]
  } as const;

  return (
    <div 
      onDoubleClick={handleWakeGesture} 
      className="h-screen w-screen bg-black select-none relative overflow-hidden"
    >
      {/* Stealth black sleep engine container layer */}
      {sleeping && (
        <div className="fixed inset-0 bg-black z-50 cursor-none transition-opacity duration-1000 pointer-events-auto" />
      )}

      {/* ── BACKGROUND MIRROR ENGINE LAYER ── */}
      <motion.div 
        className="absolute inset-0 z-0 w-full h-full"
        animate={{
          y: viewState === 'dashboard' ? "-100%" : "0%",
          scale: viewState === 'dashboard' ? 0.95 : 1,
          opacity: viewState === 'dashboard' ? 0.2 : 1
        }}
        transition={transitionConfig}
      >
        <SmartMirror />
        
        {viewState === 'mirror' && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-zinc-500 text-xs font-mono animate-bounce flex flex-col items-center pointer-events-none">
            <span>▲</span>
            <span>SWIPE UP FOR DASHBOARD</span>
          </div>
        )}
      </motion.div>

      {/* ── USER INTERFACE DASHBOARD FOREGROUND OVERLAY ── */}
      <motion.div
        ref={dashboardContainerRef}
        className="absolute inset-0 z-10 w-full h-full bg-black/40 backdrop-blur-md p-8 overflow-y-auto"
        initial={{ y: "100%" }}
        animate={{
          y: viewState === 'dashboard' ? "0%" : "100%"
        }}
        transition={transitionConfig}
      >
        <div className="max-w-7xl mx-auto min-h-full flex flex-col justify-center">
          
          <div 
            onClick={() => setViewState('mirror')}
            className="cursor-pointer mx-auto mb-2 text-zinc-600 hover:text-zinc-400 text-xs font-mono flex flex-col items-center py-2"
          >
            <span>▼ SWIPE DOWN TO RETURN</span>
          </div>

          {/* Header */}
          <div className="mb-6 flex flex-col items-center text-center gap-1 drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
            <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              Reflect AI
            </h1>
            <p className="text-xs font-mono uppercase tracking-[0.3em] text-zinc-400">
              Intelligent Mirror Core Systems OS
            </p>
          </div>

          <div className="mb-6 flex justify-center items-center drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
            <AIOrb />
          </div>

          {/* Grid Layout Cards Node Component Map */}
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 mt-4">
            <ClockCard />
            <WeatherCard />
            <HealthCard />
            <EnvironmentCard />
            
            {/* Bound attendance block component state pipeline properties mapping inputs */}
            <AttendanceCard 
              status={attendanceStatus}
              setStatus={setAttendanceStatus}
              onOpenRegister={() => {
                setRegStep("form");
                setShowRegisterModal(true);
              }}
            />
            
            <NewsCard />
            <FaceStatusCard />
            <RelayCard />

            <GlassCard
              onClick={() => router.push("/fingerprint")}
              className="cursor-pointer group hover:border-zinc-500/30 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🔐</span>
                <h2 className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
                  Fingerprint System
                </h2>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-light text-zinc-200 group-hover:text-white transition-colors">
                  Biometric Gateway
                </p>
                <p className="text-xs text-zinc-500 font-sans">
                  Click to Register or Verify Identity
                </p>
              </div>
            </GlassCard>
          </div>

          <div 
            onClick={() => setViewState('mirror')}
            className="cursor-pointer mx-auto mt-12 text-zinc-600 hover:text-zinc-400 text-xs font-mono flex flex-col items-center py-2 animate-pulse"
          >
            <span>▲ SWIPE UP TO CYCLE BACK TO MIRROR</span>
          </div>

        </div>
      </motion.div>

      {/* ── MODAL COMPONENT WINDOW CONTEXT PLACEMENT AREA ── */}
      {/* Having it here lets 'fixed' safely render across the entire screen viewport without clipping inside grid elements */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 min-h-[280px] flex flex-col justify-center shadow-2xl">
            
            {/* STEP 1: FORM */}
            {regStep === "form" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-200">New Registration</h3>
                  <p className="text-xs text-zinc-500">Enter student details first.</p>
                </div>

                <form onSubmit={handleRegisterFlow} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Student Name</label>
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-600 rounded-lg p-2 text-sm text-white focus:outline-none placeholder-zinc-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">USN / ID Reference</label>
                    <input
                      type="text"
                      required
                      placeholder="1XX22XX000"
                      value={regUsn}
                      onChange={(e) => setRegUsn(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-600 rounded-lg p-2 text-sm text-white focus:outline-none placeholder-zinc-600"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowRegisterModal(false)}
                      className="flex-1 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-lg py-2 text-xs transition hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-white text-black font-semibold rounded-lg py-2 text-xs transition hover:bg-zinc-200"
                    >
                      Next: Scan Card
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* STEP 2: SCANNING PROGRESS */}
            {regStep === "scanning" && (
              <div className="text-center space-y-4 py-6">
                <div className="relative mx-auto w-16 h-16 flex items-center justify-center bg-zinc-900 rounded-full border border-zinc-800">
                  <span className="text-3xl animate-pulse">📇</span>
                  <span className="absolute inset-0 rounded-full border border-blue-500 animate-ping opacity-70" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-md font-medium text-white tracking-wide uppercase font-mono text-blue-400">
                    Waiting for Card Tap...
                  </h4>
                  <p className="text-xs text-zinc-400 max-w-[240px] mx-auto">
                    Please place the physical RFID tag onto your card reader device now.
                  </p>
                </div>
              </div>
            )}

            {/* STEP 3: SUCCESS */}
            {regStep === "success" && (
              <div className="text-center space-y-4 py-6 animate-fadeIn">
                <div className="mx-auto w-16 h-16 flex items-center justify-center bg-emerald-950/50 border border-emerald-500 rounded-full text-emerald-400 text-3xl">
                  ✓
                </div>
                <div className="space-y-1">
                  <h4 className="text-md font-semibold text-emerald-400">
                    Registration Successful!
                  </h4>
                  <p className="text-xs text-zinc-300 font-medium">
                    {regName}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-mono">
                    UID Assigned: {scannedUid}
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}