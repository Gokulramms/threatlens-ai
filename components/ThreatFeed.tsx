"use client";
// components/ThreatFeed.tsx - Recent threats widget

import { useEffect, useState } from "react";
import Link from "next/link";
import SeverityBadge from "./SeverityBadge";
import { timeAgo, categoryColor, parseJsonField } from "@/lib/utils";
import { ExternalLink, ChevronRight } from "lucide-react";

interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  sourceLogo: string | null;
  severity: string;
  category: string;
  publishedAt: string;
  summary: string | null;
  analysis?: { executiveSummary: string } | null;
  actors?: { actor: { name: string } }[];
  mitreMapping?: { technique: { techniqueId: string; name: string } }[];
}

export default function ThreatFeed() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/articles?limit=8&sort=publishedAt&order=desc")
      .then((r) => r.json())
      .then((d) => setArticles(d.articles || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="glass-card bg-white border border-[#E5E7EB] rounded-xl shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB]">
        <h3 className="text-sm font-bold text-[#111827]">Latest Threats</h3>
        <Link href="/threats" className="text-xs text-[#C1121F] hover:underline flex items-center gap-1 font-bold">
          View all <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
 
      <div className="divide-y divide-[#E5E7EB]">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="p-4 space-y-2">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
            </div>
          ))
        ) : articles.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-[#6B7280] text-sm font-bold">No articles yet.</p>
            <p className="text-[#9CA3AF] text-xs mt-1">Sync your threat data feed to begin.</p>
          </div>
        ) : (
          articles.map((article) => (
            <ArticleRow key={article.id} article={article} />
          ))
        )}
      </div>
    </div>
  );
}
 
function ArticleRow({ article }: { article: Article }) {
  return (
    <div className="px-5 py-3.5 hover:bg-[#F9FAFB] transition-colors group">
      <div className="flex items-start gap-3">
        <span className="text-lg mt-0.5 flex-shrink-0">{article.sourceLogo || "📰"}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 flex-wrap">
            <SeverityBadge severity={article.severity} />
            <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${categoryColor(article.category)}`}>
              {article.category}
            </span>
          </div>
          <a
            href={article.url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm font-bold text-[#111827] hover:text-[#C1121F] mt-1.5 leading-snug transition-colors"
          >
            {article.title}
          </a>
          {article.analysis?.executiveSummary && (
            <p className="text-xs text-[#4B5563] mt-1 line-clamp-1">
              {article.analysis.executiveSummary}
            </p>
          )}
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[10px] text-[#6B7280] font-medium">{article.source}</span>
            <span className="text-[10px] text-[#E5E7EB]">•</span>
            <span className="text-[10px] text-[#6B7280] font-medium">{timeAgo(article.publishedAt)}</span>
            {article.actors && article.actors.length > 0 && (
              <>
                <span className="text-[10px] text-[#E5E7EB]">•</span>
                <span className="text-[10px] text-blue-600 font-semibold">
                  {article.actors[0].actor.name}
                </span>
              </>
            )}
          </div>
        </div>
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#9CA3AF] hover:text-[#4B5563] opacity-0 group-hover:opacity-100 transition-all flex-shrink-0 mt-1"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
