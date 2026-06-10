import ClockCard from "@/components/ClockCard";
import EnvironmentCard from "@/components/EnvironmentCard";
import FaceStatusCard from "@/components/FaceStatusCard";
import HealthCard from "@/components/HealthCard";
import NewsCard from "@/components/NewsCard";
import ProfileCard from "@/components/ProfileCard";
import RelayCard from "@/components/RelayCard";
import StudentCard from "@/components/StudentCard";
import WeatherCard from "@/components/WeatherCard";

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        <ProfileCard />

        <div className="grid gap-6 md:grid-cols-2">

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