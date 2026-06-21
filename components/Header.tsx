"use client";
import { useState, useEffect, useRef } from "react";
import { Search, Bell, RefreshCw, Settings, ChevronDown, User, LogOut, ShieldAlert, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

interface UnreadAdvisory {
  id: string;
  advisoryId: string;
  title: string;
  severity: string;
  publishedDate: string;
  link: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [unreadAdvisories, setUnreadAdvisories] = useState<UnreadAdvisory[]>([]);
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  const fetchUnread = async () => {
    try {
      const res = await fetch("/api/cert-in?unread=true");
      if (res.ok) {
        const data = await res.json();
        setUnreadAdvisories(data.advisories || []);
      }
    } catch (err) {
      console.error("Failed to fetch unread advisories:", err);
    }
  };

  useEffect(() => {
    fetchUnread();
    // Poll every 30 seconds for new alerts
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetch("/api/ingest", { method: "POST" });
      await fetchUnread();
    } catch {
      // silently fail
    } finally {
      setTimeout(() => setRefreshing(false), 2000);
    }
  };

  const handleClearNotifications = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch("/api/cert-in", { method: "POST" });
      if (res.ok) {
        setUnreadAdvisories([]);
        // dispatch custom event to update CertIn page state if open
        window.dispatchEvent(new Event("certin-notifications-cleared"));
      }
    } catch (err) {
      console.error("Failed to clear notifications:", err);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      window.location.href = `/threats?q=${encodeURIComponent(query)}`;
    }
  };

  return (
    <header className="flex items-center justify-between px-8 py-4 border-b border-[#E5E7EB] bg-white sticky top-0 z-30 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-[#111827] tracking-tight flex items-center gap-2">
          {title}
        </h1>
        {subtitle && <p className="text-xs font-medium text-[#6B7280] mt-1">{subtitle}</p>}
      </div>

      {/* Search + Actions */}
      <div className="flex items-center gap-4">
        {/* Global search */}
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearching(true)}
            onBlur={() => setSearching(false)}
            placeholder="Search IOCs, CVEs, or Threat Actors..."
            className={cn(
              "bg-[#F8F9FA] border border-[#E5E7EB] text-[#111827] placeholder-[#9CA3AF] rounded-md px-4 py-2 pl-9 text-sm font-medium outline-none transition-all duration-300 focus:border-[#C1121F] focus:ring-1 focus:ring-[#C1121F]/30",
              searching ? "w-80" : "w-64"
            )}
          />
        </form>

        <div className="w-px h-6 bg-[#E5E7EB]" />

        {/* Action Buttons */}
        <button
          onClick={handleRefresh}
          title="Force Real-Time Validation Pipeline"
          className={cn(
            "p-2 rounded-md border border-[#E5E7EB] bg-white hover:bg-[#F8F9FA] text-[#4B5563] transition-colors",
            refreshing && "text-[#C1121F] border-[#C1121F]/30 bg-[#C1121F]/5"
          )}
        >
          <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} />
        </button>

        {/* Dynamic Notification Center */}
        <div className="relative" ref={bellRef}>
          <button
            onClick={() => setBellOpen(!bellOpen)}
            className={cn(
              "relative p-2 rounded-md border border-[#E5E7EB] bg-white hover:bg-[#F8F9FA] text-[#4B5563] transition-colors",
              bellOpen && "bg-[#F8F9FA] text-[#111827]"
            )}
          >
            <Bell className="w-4 h-4" />
            {unreadAdvisories.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#DC2626] rounded-full ring-2 ring-white animate-pulse" />
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5E7EB] rounded-lg shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2 border-b border-[#E5E7EB] flex items-center justify-between">
                <span className="font-bold text-xs text-[#111827] uppercase tracking-wider">
                  CERT-In Notifications ({unreadAdvisories.length})
                </span>
                {unreadAdvisories.length > 0 && (
                  <button
                    onClick={handleClearNotifications}
                    className="text-[10px] text-[#C1121F] font-bold hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto no-scrollbar">
                {unreadAdvisories.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-[#6B7280]">
                    No new CERT-In alerts.
                  </div>
                ) : (
                  unreadAdvisories.map((adv) => (
                    <div
                      key={adv.id}
                      className="px-4 py-3 border-b border-[#F3F4F6] last:border-b-0 hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                      onClick={() => {
                        window.location.href = `/cert-in?id=${adv.id}`;
                        setBellOpen(false);
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#C1121F]" />
                        <span className="text-[10px] font-bold text-[#C1121F] uppercase">
                          {adv.advisoryId}
                        </span>
                        <span className={cn(
                          "text-[9px] px-1 rounded-sm font-bold uppercase",
                          adv.severity === "CRITICAL" && "bg-red-100 text-red-700",
                          adv.severity === "HIGH" && "bg-orange-100 text-orange-700",
                          adv.severity === "MEDIUM" && "bg-yellow-100 text-yellow-700",
                          adv.severity === "LOW" && "bg-green-100 text-green-700"
                        )}>
                          {adv.severity}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#111827] line-clamp-2 leading-snug">
                        {adv.title}
                      </p>
                      <span className="text-[10px] text-[#9CA3AF] mt-1 block">
                        {new Date(adv.publishedDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        })}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="px-4 py-2 border-t border-[#E5E7EB] text-center">
                <Link
                  href="/cert-in"
                  className="text-xs text-[#4B5563] hover:text-[#C1121F] font-bold inline-flex items-center gap-1 transition-colors"
                  onClick={() => setBellOpen(false)}
                >
                  View All Advisories
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
