export default function FaceStatusCard() {
  const isRecognized = false;
  const userName = "Guest";

  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6 text-white shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">
        👤 Face Status
      </h2>

      <div className="space-y-3">

        <div className="flex justify-between">
          <span>Face Detected</span>
          <span className="font-bold text-green-400">
            Yes
          </span>
        </div>

        <div className="flex justify-between">
          <span>Status</span>
          <span className="font-bold">
            {isRecognized ? "Recognized" : "Guest Mode"}
          </span>
        </div>

        <div className="flex justify-between">
          <span>User</span>
          <span className="font-bold text-cyan-400">
            {userName}
          </span>
        </div>

      </div>
    </div>
  );
}