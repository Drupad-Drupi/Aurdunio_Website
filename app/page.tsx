import ClockCard from "../components/ClockCard";
import WeatherCard from "../components/WeatherCard";
import HealthCard from "../components/HealthCard";
import EnvironmentCard from "../components/EnvironmentCard";
import StudentCard from "../components/StudentCard";
import NewsCard from "../components/NewsCard";
import FaceStatusCard from "../components/FaceStatusCard";
import RelayCard from "../components/RelayCard";

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white p-6">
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
    </main>
  );
}