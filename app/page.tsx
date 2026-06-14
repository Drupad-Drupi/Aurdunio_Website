'use client';

import SmartMirror from '@/components/SmartMirror';
import ClockCard from "../components/ClockCard";
import WeatherCard from "../components/WeatherCard";
import HealthCard from "../components/HealthCard";
import EnvironmentCard from "../components/EnvironmentCard";
import StudentCard from "../components/StudentCard";
import NewsCard from "../components/NewsCard";
import FaceStatusCard from "../components/FaceStatusCard";
import RelayCard from "../components/RelayCard";
import VoiceWave from "../components/VoiceWave";
import AIOrb from "../components/AIOrb";

export default function Home() {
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
          <StudentCard />
          <NewsCard />
          <FaceStatusCard />
          <RelayCard />
        </div>

      </div>
    </main>
  );
}