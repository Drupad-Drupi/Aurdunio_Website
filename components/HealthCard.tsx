export default function HealthCard() {
  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6 text-white shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">
        ❤️ Health Monitor
      </h2>

      <div className="space-y-3">

        <div className="flex justify-between">
          <span>Heart Rate</span>
          <span className="font-bold text-red-400">
            78 bpm
          </span>
        </div>

        <div className="flex justify-between">
          <span>SpO₂</span>
          <span className="font-bold text-blue-400">
            98%
          </span>
        </div>

        <div className="flex justify-between">
          <span>Body Temperature</span>
          <span className="font-bold text-orange-400">
            36.8°C
          </span>
        </div>

      </div>
    </div>
  );
}