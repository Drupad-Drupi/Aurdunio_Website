export default function EnvironmentCard() {
  return (
    <div className="rounded-2xl border p-6 bg-zinc-900 text-white">
      <h2 className="text-xl font-semibold">
        Environment
      </h2>

      <p className="mt-2">
        Temperature: -- °C
      </p>

      <p>
        Humidity: -- %
      </p>

      <p>
        Air Quality: --
      </p>
    </div>
  );
}