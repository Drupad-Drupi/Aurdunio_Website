// app/page.tsx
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
    <main 
      className="min-h-screen bg-[#030305] text-white p-8 relative overflow-hidden
                 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] 
                 [background-size:32px_32px]"
    >
      {/* Cinematic Ambient Glow Layers */}
      <div className="absolute top-[-20%] left-[-10%] w-[60rem] h-[60rem] rounded-full bg-blue-500/[0.04] blur-[150px] pointer-events-none mix-blend-screen animate-pulse duration-[10s]" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[50rem] h-[50rem] rounded-full bg-cyan-500/[0.03] blur-[130px] pointer-events-none mix-blend-screen animate-pulse duration-[14s]" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Futuristic Dashboard Header */}
        <div className="mb-8 flex flex-col items-center text-center gap-2">
          <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(255,255,255,0.05)]">
            Reflect AI
          </h1>
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-zinc-500">
            Intelligent Mirror Core Systems OS
          </p>
        </div>

        {/* Central Interactive AI Orb */}
        <div className="mb-10 flex justify-center items-center">
          <AIOrb />
        </div>

        {/* Live Audio Feedback Layer */}
        <div className="mb-12 max-w-xl mx-auto">
          <VoiceWave />
        </div>

        {/* Dashboard Grid Structure */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 mt-10">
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