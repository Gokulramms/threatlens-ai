"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import ThreatFeed from "@/components/ThreatFeed";
import RecentCertInAdvisories from "@/components/RecentCertInAdvisories";
import { 
  Shield, AlertTriangle, Bug, Globe, Activity, 
  TrendingUp, Users, Database, RefreshCw, ShieldAlert
} from "lucide-react";

interface Stats {
  articles: { total: number; last24h: number; bySeverity: { critical: number; high: number; medium: number; low: number }; };
  iocs: { total: number };
  certin: { total: number; new: number };
  mitre: { total: number };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [ingesting, setIngesting] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 60000);
    return () => clearInterval(interval);
  }, []);

  async function fetchStats() {
    try {
      const res = await fetch("/api/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
        setLastUpdated(new Date());
      }
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleIngest() {
    setIngesting(true);
    try {
      const res = await fetch("/api/ingest", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        await fetchStats();
      }
    } catch (err) {
      console.error("Ingest failed:", err);
    } finally {
      setIngesting(false);
    }
  }

  return (
    <div className="flex flex-col min-h-full bg-[#F8F9FA]">
      <Header title="Threat Intelligence Dashboard" />

      <div className="flex-1 p-8 space-y-8">
        {/* Hero Banner */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-[#C1121F]" />
          <div className="relative flex items-center justify-between pl-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#C1121F]" />
                Live Threat Intelligence
              </h2>
              <p className="text-sm text-[#4B5563] mt-1 font-medium">
                Monitoring strictly validated sources • AI-powered Qwen 2.5 Local analysis • Real-time IOC extraction
              </p>
            </div>
            <button
              onClick={handleIngest}
              disabled={ingesting}
              className="btn-primary shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${ingesting ? "animate-spin" : ""}`} />
              {ingesting ? "Validating Feeds..." : "Force Real-time Sync"}
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse bg-white border border-[#E5E7EB] h-28 rounded-lg" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Critical Threats"
                value={stats?.articles.bySeverity.critical || 0}
                icon={AlertTriangle}
                color="red"
                trend="+0 today"
                href="/threats"
              />
              <StatCard
                title="High Severity"
                value={stats?.articles.bySeverity.high || 0}
                icon={Shield}
                color="orange"
                trend={`+0 new`}
                href="/threats"
              />
              <StatCard
                title="Verified Articles"
                value={stats?.articles.total || 0}
                icon={Database}
                color="blue"
                trend="From 14 allowed sources"
                href="/news"
              />
              <StatCard
                title="Active IOCs"
                value={stats?.iocs.total || 0}
                icon={Globe}
                color="purple"
                trend="IPs, Domains, Hashes"
                href="/iocs"
              />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="CERT-In Advisories"
                value={stats?.certin.total || 0}
                icon={AlertTriangle}
                color="red"
                trend="From Indian CERT portal"
                href="/cert-in"
              />
              <StatCard
                title="New CERT-In Alerts"
                value={stats?.certin.new || 0}
                icon={ShieldAlert}
                color="yellow"
                trend="Pending SOC review"
                href="/cert-in"
              />
              <StatCard
                title="MITRE Techniques"
                value={stats?.mitre.total || 0}
                icon={Activity}
                color="cyan"
                trend="ATT&CK mapped"
                href="/mitre"
              />
              <StatCard
                title="Data Pipeline"
                value={14}
                icon={Database}
                color="blue"
                trend="Strict validation active"
                href="/news"
              />
            </div>
          </>
        )}

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ThreatFeed />
          </div>
          <div className="space-y-8">
            <RecentCertInAdvisories />
          </div>
        </div>
      </div>
    </div>
  );
}
