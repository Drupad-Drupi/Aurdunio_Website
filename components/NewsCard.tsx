export default function NewsCard() {
  const news = [
    "🚀 OpenAI releases new AI features",
    "📚 Education reforms announced",
    "💻 Tech companies hiring interns",
  ];

  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6 text-white shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">
        📰 Latest News
      </h2>

      <div className="space-y-3">
        {news.map((item, index) => (
          <div
            key={index}
            className="border-b border-zinc-700 pb-2 last:border-none"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}