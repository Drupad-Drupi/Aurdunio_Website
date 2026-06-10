export default function WeatherCard() {
  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6 text-white shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">
        🌤️ Weather
      </h2>

      <div className="space-y-2">
        <p className="text-4xl font-bold">
          28°C
        </p>

        <p className="text-lg">
          Sunny ☀️
        </p>

        <p className="text-sm text-zinc-400">
          Bengaluru, India
        </p>
      </div>
    </div>
  );
}