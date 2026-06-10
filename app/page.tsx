import ClockCard from "../components/ClockCard";
import WeatherCard from "../components/WeatherCard";

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="grid gap-6 md:grid-cols-2">
        <ClockCard />
        <WeatherCard />
      </div>
    </main>
  );
}