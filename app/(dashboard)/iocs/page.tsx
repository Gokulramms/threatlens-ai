"use client";
// app/(dashboard)/iocs/page.tsx - IOC Browser

import { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import { Search, Copy, ChevronLeft, ChevronRight, Globe, Hash, Mail, Link as LinkIcon, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { getVirusTotalLink } from "@/lib/virustotal";

interface IOC {
  id: string;
  type: string;
  value: string;
  count: number;
  firstSeen: string;
  lastSeen: string;
  article: { id: string; title: string; source: string; severity: string };
  vtMalicious: number;
  vtTotal: number;
  vtLastScan: string | null;
}

interface TypeCount {
  type: string;
  count: number;
}

const IOC_ICONS: Record<string, React.ElementType> = {
  IPv4: Globe,
  IPv6: Globe,
  DOMAIN: Globe,
  URL: LinkIcon,
  EMAIL: Mail,
  MD5: Hash,
  SHA1: Hash,
  SHA256: Hash,
};

const IOC_COLORS: Record<string, string> = {
  IPv4:   "text-blue-700 bg-blue-50 border-blue-200",
  IPv6:   "text-indigo-700 bg-indigo-50 border-indigo-200",
  DOMAIN: "text-cyan-700 bg-cyan-50 border-cyan-200",
  URL:    "text-green-700 bg-green-50 border-green-200",
  EMAIL:  "text-amber-700 bg-amber-50 border-amber-200",
  MD5:    "text-purple-700 bg-purple-50 border-purple-200",
  SHA1:   "text-slate-700 bg-slate-50 border-slate-200",
  SHA256: "text-pink-700 bg-pink-50 border-pink-200",
};

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: "text-red-700 font-bold",
  HIGH:     "text-orange-700 font-bold",
  MEDIUM:   "text-yellow-700 font-bold",
  LOW:      "text-green-700 font-bold",
  UNKNOWN:  "text-slate-500 font-bold",
};


export default function IOCsPage() {
  const [iocs, setIOCs] = useState<IOC[]>([]);
  const [typeCounts, setTypeCounts] = useState<TypeCount[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 50, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState<string | null>(null);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [selectedScan, setSelectedScan] = useState<any | null>(null);

  const fetchIOCs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "50" });
    if (search) params.set("q", search);
    if (type) params.set("type", type);

    try {
      const res = await fetch(`/api/iocs?${params}`);
      const data = await res.json();
      setIOCs(data.iocs || []);
      setTypeCounts(data.typeCounts || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 50, pages: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, type]);

  useEffect(() => { fetchIOCs(); }, [fetchIOCs]);

  const copyToClipboard = (value: string) => {
    navigator.clipboard.writeText(value);
    setCopied(value);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleScan = async (value: string, iocType: string, id: string) => {
    setScanningId(id);
    try {
      const res = await fetch(`/api/virustotal/scan?value=${encodeURIComponent(value)}&type=${encodeURIComponent(iocType)}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedScan({ ...data, value });
        // Update local state instantly so the table displays the new score
        setIOCs((prevIOCs) =>
          prevIOCs.map((ioc) =>
            ioc.id === id
              ? {
                  ...ioc,
                  vtMalicious: data.stats.malicious,
                  vtTotal: data.stats.malicious + data.stats.suspicious + data.stats.harmless + data.stats.undetected,
                  vtLastScan: new Date().toISOString(),
                }
              : ioc
          )
        );
      }
    } catch (err) {
      console.error("Failed to run VirusTotal scan:", err);
    } finally {
      setScanningId(null);
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-[#F8F9FA] text-[#111827]">
      <Header title="IOC Browser" subtitle={`${pagination.total} threat indicators tracked`} />
      
      <div className="flex-1 p-6">
        {/* Type filter pills */}
        <div className="bg-white border border-[#E5E7EB] rounded-lg shadow-sm p-4 mb-5 flex flex-wrap gap-3 items-center">
          <button
            onClick={() => { setType(""); setPage(1); }}
            className={cn("px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all", type === "" ? "bg-red-50 text-[#C1121F] border-red-200" : "bg-white text-[#4B5563] border-[#E5E7EB] hover:border-slate-300")}
          >
            All ({typeCounts.reduce((a, t) => a + t.count, 0)})
          </button>
          {typeCounts.map((t) => (
            <button
              key={t.type}
              onClick={() => { setType(t.type); setPage(1); }}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all", type === t.type ? "bg-red-50 text-[#C1121F] border-red-200" : "bg-white text-[#4B5563] border-[#E5E7EB] hover:border-slate-300")}
            >
              {t.type} ({t.count})
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="bg-white border border-[#E5E7EB] rounded-lg shadow-sm p-3 mb-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by IOC value (IP, domain, hash, URL, email)..."
              className="w-full bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg px-4 py-2 pl-9 text-sm font-medium outline-none focus:border-[#C1121F] focus:ring-1 focus:ring-[#C1121F]/30"
            />
          </div>
        </div>

        {/* IOC table */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-sm overflow-hidden w-full">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-[#E5E7EB]">
                <th className="px-5 py-3 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Type</th>
                <th className="px-5 py-3 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Value</th>
                <th className="px-5 py-3 text-xs font-bold text-[#6B7280] uppercase tracking-wider">VT Score</th>
                <th className="px-5 py-3 text-xs font-bold text-[#6B7280] uppercase tracking-wider">First Seen</th>
                <th className="px-5 py-3 text-xs font-bold text-[#6B7280] uppercase tracking-wider hidden lg:table-cell">Source Article</th>
                <th className="px-5 py-3 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Severity</th>
                <th className="px-5 py-3 text-xs font-bold text-[#6B7280] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {loading ? (
                Array.from({ length: 15 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-5 py-4"><div className="skeleton h-4 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : iocs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <Hash className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <p className="text-slate-500 font-bold">No IOCs found</p>
                  </td>
                </tr>
              ) : (
                iocs.map((ioc) => {
                  const Icon = IOC_ICONS[ioc.type] || Hash;
                  const colorClass = IOC_COLORS[ioc.type] || "text-slate-400 bg-slate-500/10 border-slate-500/30";
                  
                  return (
                    <tr key={ioc.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-5 py-3.5">
                        <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border", colorClass)}>
                          <Icon className="w-3 h-3" />
                          {ioc.type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-[#111827] max-w-xs truncate">{ioc.value}</span>
                          {ioc.count > 1 && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100 font-bold">{ioc.count}×</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {ioc.vtLastScan ? (
                          <button
                            onClick={() => setSelectedScan({
                              source: "VirusTotal Live API (Cached)",
                              scanType: ioc.type,
                              value: ioc.value,
                              reputation: ioc.vtMalicious > 0 ? -ioc.vtMalicious * 2 : 5,
                              ratio: `${ioc.vtMalicious}/${ioc.vtTotal}`,
                              permalink: getVirusTotalLink(ioc.value, ioc.type),
                              lastAnalysisDate: new Date(ioc.vtLastScan).toLocaleString("en-IN"),
                              stats: {
                                malicious: ioc.vtMalicious,
                                suspicious: 0,
                                harmless: ioc.vtTotal - ioc.vtMalicious,
                                undetected: 0
                              }
                            })}
                            className={cn(
                              "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border hover:opacity-85 transition-opacity",
                              ioc.vtMalicious > 0 
                                ? "bg-red-50 text-red-700 border-red-200" 
                                : "bg-green-50 text-green-700 border-green-200"
                            )}
                            title="Click to view detailed report"
                          >
                            VT: {ioc.vtMalicious}/{ioc.vtTotal}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border bg-gray-50 text-gray-500 border-gray-200">
                            Pending Scan
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#6B7280]">{new Date(ioc.firstSeen).toLocaleDateString("en-IN")}</td>
                      <td className="px-5 py-3.5 hidden lg:table-cell">
                        <p className="text-xs text-[#111827] max-w-xs truncate font-semibold">{ioc.article.title}</p>
                        <p className="text-[10px] text-[#6B7280] mt-0.5">{ioc.article.source}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={cn(
                          "text-xs font-bold",
                          ioc.article.severity === "CRITICAL" && "text-red-600",
                          ioc.article.severity === "HIGH" && "text-orange-600",
                          ioc.article.severity === "MEDIUM" && "text-yellow-600",
                          ioc.article.severity === "LOW" && "text-green-600",
                          ioc.article.severity === "UNKNOWN" && "text-slate-500"
                        )}>
                          {ioc.article.severity}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleScan(ioc.value, ioc.type, ioc.id)}
                            disabled={scanningId === ioc.id}
                            className="p-1.5 rounded hover:bg-[#F3F4F6] text-blue-600 hover:text-blue-700 transition-colors inline-flex items-center justify-center"
                            title="Scan with VirusTotal"
                          >
                            {scanningId === ioc.id ? (
                              <div className="animate-spin w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full" />
                            ) : (
                              <ShieldAlert className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => copyToClipboard(ioc.value)}
                            className="p-1.5 rounded hover:bg-[#F3F4F6] text-[#4B5563] hover:text-[#111827] transition-colors"
                            title="Copy Value"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          </div>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-[#6B7280] font-bold">{pagination.total} total indicators</p>
            <div className="flex gap-2 items-center">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-2 border border-[#E5E7EB] bg-white rounded-lg disabled:opacity-40 hover:bg-[#F8F9FA]">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-[#6B7280] font-bold">{page} / {pagination.pages}</span>
              <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="p-2 border border-[#E5E7EB] bg-white rounded-lg disabled:opacity-40 hover:bg-[#F8F9FA]">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* VirusTotal Results Dialog */}
        {selectedScan && (
          <div className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F8F9FA] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-blue-600" />
                  <span className="font-bold text-xs text-[#111827] uppercase tracking-wider">VirusTotal Report</span>
                </div>
                <span className="text-[10px] font-bold bg-[#E5E7EB] px-2 py-0.5 rounded text-[#4B5563]">
                  {selectedScan.source}
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Indicator Value info */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Indicator Scanned</label>
                  <p className="font-mono text-xs text-[#111827] bg-[#F8F9FA] p-2.5 rounded border border-[#E5E7EB] mt-1 break-all select-all">
                    {selectedScan.value}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Indicator Type</label>
                    <p className="text-xs font-bold text-[#111827] mt-0.5">{selectedScan.scanType}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Community Reputation</label>
                    <p className={cn(
                      "text-xs font-black mt-0.5",
                      selectedScan.reputation < 0 ? "text-red-600" : "text-green-600"
                    )}>
                      {selectedScan.reputation > 0 ? `+${selectedScan.reputation}` : selectedScan.reputation}
                    </p>
                  </div>
                </div>

                {/* Detection Progress bar */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="text-[#4B5563]">Detection Ratio</span>
                    <span className={selectedScan.stats.malicious > 0 ? "text-red-600" : "text-green-600"}>
                      {selectedScan.ratio} engines
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#E5E7EB] rounded-full overflow-hidden flex">
                    <div 
                      className="bg-red-500 h-full" 
                      style={{ width: `${(selectedScan.stats.malicious / 72) * 100}%` }} 
                    />
                    <div 
                      className="bg-yellow-500 h-full" 
                      style={{ width: `${(selectedScan.stats.suspicious / 72) * 100}%` }} 
                    />
                    <div 
                      className="bg-green-500 h-full" 
                      style={{ width: `${(selectedScan.stats.harmless / 72) * 100}%` }} 
                    />
                  </div>
                </div>

                {/* Detailed stats table */}
                <div className="grid grid-cols-4 gap-2 text-center pt-2">
                  <div className="bg-red-50 border border-red-100 rounded-lg p-2">
                    <div className="text-base font-black text-red-600">{selectedScan.stats.malicious}</div>
                    <div className="text-[9px] text-red-700 font-bold uppercase mt-0.5">Malicious</div>
                  </div>
                  <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-2">
                    <div className="text-base font-black text-yellow-600">{selectedScan.stats.suspicious}</div>
                    <div className="text-[9px] text-yellow-700 font-bold uppercase mt-0.5">Suspicious</div>
                  </div>
                  <div className="bg-green-50 border border-green-100 rounded-lg p-2">
                    <div className="text-base font-black text-green-600">{selectedScan.stats.harmless}</div>
                    <div className="text-[9px] text-green-700 font-bold uppercase mt-0.5">Harmless</div>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2">
                    <div className="text-base font-black text-slate-600">{selectedScan.stats.undetected}</div>
                    <div className="text-[9px] text-slate-600 font-bold uppercase mt-0.5">Undetected</div>
                  </div>
                </div>

                <div className="text-[10px] text-[#9CA3AF] text-right pt-1">
                  Last Scanned: {selectedScan.lastAnalysisDate}
                </div>
              </div>

              <div className="px-5 py-4 border-t border-[#E5E7EB] bg-[#F8F9FA] flex items-center justify-end gap-3">
                <button
                  onClick={() => setSelectedScan(null)}
                  className="px-4 py-2 border border-[#E5E7EB] bg-white text-[#4B5563] rounded-lg text-xs font-bold hover:bg-[#F8F9FA] transition-colors"
                >
                  Close Report
                </button>
                <a
                  href={selectedScan.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#C1121F] text-white rounded-lg text-xs font-bold hover:bg-[#A80F1A] transition-colors inline-flex items-center gap-1.5"
                >
                  Open VirusTotal
                  <Globe className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}

        {copied && (
          <div className="fixed bottom-6 right-6 bg-green-50 border border-green-200 px-4 py-2 text-sm text-green-700 font-bold rounded-lg shadow-md animate-in fade-in duration-200">
            ✓ Copied to clipboard
          </div>
        )}
      </div>
    </div>
  );
}
