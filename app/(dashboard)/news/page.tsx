"use client";
// app/(dashboard)/news/page.tsx - Raw News Feed

import { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import SeverityBadge from "@/components/SeverityBadge";
import { Search, ExternalLink, Filter, ChevronLeft, ChevronRight, Newspaper, BookOpen } from "lucide-react";
import { timeAgo, categoryColor } from "@/lib/utils";

interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  sourceLogo: string | null;
  author: string | null;
  severity: string;
  category: string;
  publishedAt: string;
  isRead: boolean;
  isAnalyzed: boolean;
  summary: string | null;
}

const SOURCES = [
  "The Hacker News", "Krebs on Security", "Dark Reading", "CyberScoop",
  "BleepingComputer", "SANS ISC", "Microsoft Security", "Google Cloud Security",
  "Palo Alto Unit 42", "CrowdStrike", "Cisco Talos", "CISA", "NIST NVD",
];

export default function NewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 30, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("");
  const [page, setPage] = useState(1);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "30", sort: "publishedAt", order: "desc" });
    if (search) params.set("q", search);
    if (source) params.set("source", source);

    try {
      const res = await fetch(`/api/articles?${params}`);
      const data = await res.json();
      setArticles(data.articles || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 30, pages: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, source]);

  useEffect(() => { fetchArticles(); }, [fetchArticles]);

  return (
    <div className="flex flex-col min-h-full">
      <Header title="News Feed" subtitle={`${pagination.total} articles from 13 sources`} />
      
      <div className="flex-1 p-6">
        {/* Filters */}
        <div className="glass-card p-4 mb-5 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search news..."
              className="search-input pl-9 w-full"
            />
          </div>
          <select
            value={source}
            onChange={(e) => { setSource(e.target.value); setPage(1); }}
            className="search-input cursor-pointer"
          >
            <option value="">All Sources</option>
            {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Articles grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => <div key={i} className="skeleton h-44 rounded-xl" />)}
          </div>
        ) : articles.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Newspaper className="w-14 h-14 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No articles found</p>
            <p className="text-slate-600 text-sm mt-1">Click "Fetch Latest" in the header to start ingesting</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {articles.map((article) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-4 block hover:border-blue-500/30 hover:scale-[1.01] transition-all group"
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-xl flex-shrink-0">{article.sourceLogo || "📰"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <SeverityBadge severity={article.severity} />
                      {article.isAnalyzed && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-medium">AI</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-600">{article.source}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 flex-shrink-0 transition-colors" />
                </div>

                <h3 className="text-sm font-semibold text-slate-200 leading-snug group-hover:text-blue-300 transition-colors line-clamp-2 mb-2">
                  {article.title}
                </h3>

                {article.summary && (
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3">{article.summary}</p>
                )}

                <div className="flex items-center justify-between">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${categoryColor(article.category)}`}>
                    {article.category}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-slate-600">
                    {article.isRead && <BookOpen className="w-3 h-3" />}
                    <span>{timeAgo(article.publishedAt)}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-6">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary p-2 rounded-lg disabled:opacity-40">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-slate-400">{page} of {pagination.pages}</span>
            <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="btn-secondary p-2 rounded-lg disabled:opacity-40">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
