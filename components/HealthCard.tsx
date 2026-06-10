export default function HealthCard() {
  return (
    <div className="rounded-2xl border p-6 bg-zinc-900 text-white">
      <h2 className="text-xl font-semibold">Health</h2>

      <p className="mt-2">
        Heart Rate: -- bpm
      </p>

      <p>
        SpO₂: -- %
      </p>

      <p>
        Body Temp: -- °C
      </p>
    </div>
  );
}