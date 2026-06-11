export default function StudentCard() {
  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6 text-white shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">
        📚 Student Zone
      </h2>

      <div className="space-y-3">

        <div className="flex justify-between">
          <span>Today's Classes</span>
          <span className="font-bold">
            3
          </span>
        </div>

        <div className="flex justify-between">
          <span>Assignments Due</span>
          <span className="font-bold text-yellow-400">
            2
          </span>
        </div>

        <div className="flex justify-between">
          <span>Next Exam</span>
          <span className="font-bold text-red-400">
            5 Days
          </span>
        </div>

        <div className="flex justify-between">
          <span>Daily Goal</span>
          <span className="font-bold text-green-400">
            Complete
          </span>
        </div>

      </div>
    </div>
  );
}