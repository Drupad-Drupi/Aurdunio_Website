export default function EnvironmentCard() {
  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6 text-white shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">
        🌿 Environment
      </h2>

      <div className="space-y-3">

        <div className="flex justify-between">
          <span>Room Temperature</span>
          <span className="font-bold">
            27°C
          </span>
        </div>

        <div className="flex justify-between">
          <span>Humidity</span>
          <span className="font-bold text-blue-400">
            62%
          </span>
        </div>

        <div className="flex justify-between">
          <span>Air Quality</span>
          <span className="font-bold text-green-400">
            Good
          </span>
        </div>

      </div>
    </div>
  );
}