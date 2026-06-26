"use client";

import { useEffect, useState } from "react";
import GlassCard from "./GlassCard";

interface Article {
  title: string;
  link: string;
  image: string | null;
  source: string;
}

export default function NewsCard() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    async function fetchNews() {
      try {
        const res = await fetch("/api/news");

        const data = await res.json();

        setArticles(data.articles || []);
      } catch (error) {
        console.error("Failed to fetch news:", error);
      }
    }

    fetchNews();

    // Refresh every 15 minutes
    const refresh = setInterval(fetchNews, 15 * 60 * 1000);

    return () => clearInterval(refresh);
  }, []);

  useEffect(() => {
    if (articles.length === 0) return;

    const slider = setInterval(() => {
      setCurrent((prev) => (prev + 1) % articles.length);
    }, 5000);

    return () => clearInterval(slider);
  }, [articles]);

  const article = articles[current];

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">📰</span>

        <h2 className="text-lg font-medium tracking-wide text-zinc-400 uppercase text-xs">
          Global Intel Feed
        </h2>
      </div>

      {article ? (
        <div className="space-y-3">
          {/* News Image */}
          {article.image ? (
            <div className="overflow-hidden rounded-xl">
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-40 object-cover rounded-xl transition-all duration-700"
              />
            </div>
          ) : (
            <div className="w-full h-40 rounded-xl bg-white/[0.03] flex items-center justify-center text-zinc-500 text-sm">
              No Image Available
            </div>
          )}

          {/* Headline */}
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm text-zinc-300 hover:text-white transition-colors duration-200 border-l-2 border-zinc-700 hover:border-cyan-500 pl-3 py-1"
          >
            {article.title}
          </a>

          {/* Footer */}
          <div className="flex justify-between items-center">
            <span className="text-xs text-zinc-500">
              {article.source}
            </span>

            <span className="text-xs text-cyan-400 font-mono">
              {current + 1}/{articles.length}
            </span>
          </div>

          {/* Slide Indicators */}
          <div className="flex justify-center gap-2 pt-1">
            {articles.map((_, index) => (
              <div
                key={index}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  current === index
                    ? "w-6 bg-cyan-400"
                    : "w-1.5 bg-zinc-600"
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-sm text-zinc-400">
          Loading latest technology news...
        </div>
      )}
    </GlassCard>
  );
}