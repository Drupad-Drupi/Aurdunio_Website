// components/NewsCard.tsx
import GlassCard from "./GlassCard";

export default function NewsCard() {
  const news = [
    "🚀 OpenAI releases new AI features",
    "📚 Education reforms announced",
    "💻 Tech companies hiring interns",
  ];

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">📰</span>
        <h2 className="text-lg font-medium tracking-wide text-zinc-400 uppercase text-xs">
          Global Intel Feed
        </h2>
      </div>

      <div className="space-y-3">
        {news.map((item, index) => (
          <div
            key={index}
            className="text-sm text-zinc-300 hover:text-white transition-colors duration-200 border-l-2 border-zinc-700 hover:border-blue-500 pl-3 py-1 bg-white/[0.01] rounded-r"
          >
            {item}
          </div>
        ))}
      </div>
    </GlassCard>
  );
}