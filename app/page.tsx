'use client';

import { useRouter } from "next/navigation";
import SmartMirror from '@/components/SmartMirror';
import ClockCard from "../components/ClockCard";
import WeatherCard from "../components/WeatherCard";
import HealthCard from "../components/HealthCard";
import EnvironmentCard from "../components/EnvironmentCard";
import NewsCard from "../components/NewsCard";
import FaceStatusCard from "../components/FaceStatusCard";
import RelayCard from "../components/RelayCard";
import VoiceWave from "../components/VoiceWave";
import AIOrb from "../components/AIOrb";
import GlassCard from "../components/GlassCard";
import AttendanceCard from "../components/AttendanceCard";

export default function Home() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-black text-white relative overflow-hidden">
      
      {/* ── BACKGROUND MIRROR ENGINE LAYER ── */}
      <div className="absolute inset-0 z-0 w-full h-full pointer-events-none">
        <SmartMirror />
      </div>

      {/* ── USER INTERFACE DASHBOARD FOREGROUND OVERLAY ── */}
      <div className="relative z-10 p-8 max-w-7xl mx-auto min-h-screen flex flex-col justify-center">
        
        {/* Futuristic Dashboard Header */}
        <div className="mb-6 flex flex-col items-center text-center gap-1 drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
          <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            Reflect AI
          </h1>
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-zinc-400">
            Intelligent Mirror Core Systems OS
          </p>
        </div>

        {/* Central Interactive AI Orb */}
        <div className="mb-6 flex justify-center items-center drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
          <AIOrb />
        </div>

        {/* Live Audio Feedback Layer */}
        <div className="mb-8 max-w-xl mx-auto w-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
          <VoiceWave />
        </div>

        {/* Dashboard Grid Structure */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 mt-4">
          <ClockCard />
          <WeatherCard />
          <HealthCard />
          <EnvironmentCard />
          
          {/* ── RFID ATTENDANCE SYSTEM NODE ── */}
          <AttendanceCard />

          <NewsCard />
          <FaceStatusCard />
          <RelayCard />

          {/* ── INTERACTIVE SECURITY GATEWAY MODULE ── */}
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

      </div>
    </main>
  );
}