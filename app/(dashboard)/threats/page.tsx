"use client";
// app/(dashboard)/threats/page.tsx - Latest Threats page

import { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import SeverityBadge from "@/components/SeverityBadge";
import { timeAgo, categoryColor } from "@/lib/utils";
import { Search, Filter, ExternalLink, ChevronLeft, ChevronRight, X, Shield } from "lucide-react";

interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  sourceLogo: string | null;
  severity: string;
  category: string;
  publishedAt: string;
  isAnalyzed: boolean;
  summary: string | null;
  analysis?: {
    executiveSummary: string;
    technicalSummary: string;
    riskAssessment: string;
    recommendedActions: string;
    threatActors: string | null;
    confidenceScore: number;
  } | null;
  actors?: { actor: { name: string } }[];
  mitreMapping?: { technique: { techniqueId: string; name: string; tactic: string } }[];
  cves?: { cve: { cveId: string; cvssScore: number | null } }[];
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

const SEVERITIES = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
const CATEGORIES = ["Ransomware", "Phishing", "Malware", "Data Breach", "APT", "Cloud Attack", "Zero-Day", "Vulnerability", "Supply Chain", "General"];

export default function ThreatsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 20, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState<Article | null>(null);
  const [page, setPage] = useState(1);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: "20",
      sort: "publishedAt",
      order: "desc",
    });
    if (search) params.set("q", search);
    if (severity) params.set("severity", severity);
    if (category) params.set("category", category);

    try {
      const res = await fetch(`/api/articles?${params}`);
      const data = await res.json();
      setArticles(data.articles || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 20, pages: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, severity, category]);

  useEffect(() => { fetchArticles(); }, [fetchArticles]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchArticles();
  };

  return (
    <div className="flex flex-col min-h-full">
      <Header title="Latest Threats" subtitle={`${pagination.total} articles tracked`} />
      
      <div className="flex-1 p-6">
        {/* Filters */}
        <div className="glass-card p-4 mb-5 flex flex-wrap gap-3 items-center">
          <form onSubmit={handleSearch} className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search threats..."
              className="search-input pl-9 w-full"
            />
          </form>
          
          <select
            value={severity}
            onChange={(e) => { setSeverity(e.target.value); setPage(1); }}
            className="search-input pr-8 cursor-pointer"
          >
            <option value="">All Severities</option>
            {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          
          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="search-input pr-8 cursor-pointer"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          {(severity || category || search) && (
            <button
              onClick={() => { setSeverity(""); setCategory(""); setSearch(""); setPage(1); }}
              className="btn-secondary gap-1.5 text-xs"
            >
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>

        <div className={`flex gap-5 ${selected ? "h-[calc(100vh-200px)]" : ""}`}>
          {/* Article list */}
          <div className={`${selected ? "w-1/2 overflow-auto" : "w-full"} space-y-3`}>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)
            ) : articles.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <Shield className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-400 font-medium">No threats found</p>
                <p className="text-slate-600 text-sm mt-1">Try adjusting your filters or trigger an ingest</p>
              </div>
            ) : (
              articles.map((article) => (
                <div
                  key={article.id}
                  onClick={() => setSelected(selected?.id === article.id ? null : article)}
                  className={`bg-white border border-[#E5E7EB] rounded-lg p-4 cursor-pointer hover:border-[#C1121F]/30 transition-all ${
                    selected?.id === article.id ? "border-[#C1121F]/50 bg-[#C1121F]/5 shadow-sm" : "shadow-sm"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl mt-0.5 flex-shrink-0">{article.sourceLogo || "📰"}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <SeverityBadge severity={article.severity} />
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${categoryColor(article.category)}`}>
                          {article.category}
                        </span>
                        {article.isAnalyzed && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-medium">
                            AI ✓
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 leading-snug">{article.title}</h3>
                      {article.analysis?.executiveSummary && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{article.analysis.executiveSummary}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 mt-2">
                        <span className="text-[10px] text-slate-600">{article.source}</span>
                        <span className="text-[10px] text-slate-700">•</span>
                        <span className="text-[10px] text-slate-600">{timeAgo(article.publishedAt)}</span>
                        {article.mitreMapping && article.mitreMapping.length > 0 && (
                          <span className="text-[10px] font-mono text-cyan-600">{article.mitreMapping[0].technique.techniqueId}</span>
                        )}
                        {article.cves && article.cves.length > 0 && (
                          <span className="text-[10px] font-mono text-yellow-600">{article.cves[0].cve.cveId}</span>
                        )}
                      </div>
                    </div>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-slate-600 hover:text-slate-400 flex-shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between pt-4">
                <p className="text-xs text-slate-500">
                  Showing {((page - 1) * pagination.limit) + 1}–{Math.min(page * pagination.limit, pagination.total)} of {pagination.total}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary p-2 rounded-lg disabled:opacity-40">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="flex items-center text-xs text-slate-400 px-3">{page} / {pagination.pages}</span>
                  <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="btn-secondary p-2 rounded-lg disabled:opacity-40">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Detail panel */}
          {selected && (
            <div className="w-1/2 bg-white border border-[#E5E7EB] rounded-lg shadow-sm p-5 overflow-auto animate-slide-in">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 pr-4">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <SeverityBadge severity={selected.severity} size="lg" />
                    <span className={`text-xs px-2 py-1 rounded border font-medium ${categoryColor(selected.category)}`}>
                      {selected.category}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 leading-snug">{selected.title}</h2>
                  <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                    <span>{selected.source}</span>
                    <span>•</span>
                    <span>{timeAgo(selected.publishedAt)}</span>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <a href={selected.url} target="_blank" rel="noopener noreferrer" className="btn-secondary p-2 rounded-lg">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button onClick={() => setSelected(null)} className="btn-secondary p-2 rounded-lg">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {selected.analysis ? (
                <div className="space-y-4">
                  <Section title="Executive Summary">
                    <p className="text-sm text-slate-700">{selected.analysis.executiveSummary}</p>
                  </Section>
                  <Section title="Technical Analysis">
                    <p className="text-sm text-slate-700">{selected.analysis.technicalSummary}</p>
                  </Section>
                  <Section title="Risk Assessment">
                    <p className="text-sm text-slate-700">{selected.analysis.riskAssessment}</p>
                  </Section>
                  {selected.analysis.recommendedActions && (
                    <Section title="Recommended Actions">
                      <ul className="space-y-1.5">
                        {JSON.parse(selected.analysis.recommendedActions).map((action: string, i: number) => (
                          <li key={i} className="text-sm text-slate-700 flex gap-2">
                            <span className="text-blue-400 font-bold flex-shrink-0">{i + 1}.</span>
                            {action}
                          </li>
                        ))}
                      </ul>
                    </Section>
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">AI Confidence</span>
                    <span className="text-green-400 font-medium">{(selected.analysis.confidenceScore * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-500 text-sm">No AI analysis available</p>
                  <p className="text-slate-600 text-xs mt-1">Ensure Ollama is running locally</p>
                </div>
              )}

              {/* MITRE Techniques */}
              {selected.mitreMapping && selected.mitreMapping.length > 0 && (
                <Section title="MITRE ATT&CK Techniques" className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {selected.mitreMapping.map((m) => (
                      <span key={m.technique.techniqueId} className="mitre-card has-data">
                        {m.technique.techniqueId} · {m.technique.name}
                      </span>
                    ))}
                  </div>
                </Section>
              )}

              {/* CVEs */}
              {selected.cves && selected.cves.length > 0 && (
                <Section title="CVEs" className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {selected.cves.map((c) => (
                      <span key={c.cve.cveId} className="ioc-badge bg-yellow-500/10 text-yellow-400 border-yellow-500/30">
                        {c.cve.cveId} {c.cve.cvssScore ? `(${c.cve.cvssScore})` : ""}
                      </span>
                    ))}
                  </div>
                </Section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{title}</h4>
      {children}
    </div>
  );
}
