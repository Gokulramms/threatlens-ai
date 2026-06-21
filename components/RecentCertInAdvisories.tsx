"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Advisory {
  id: string;
  advisoryId: string;
  title: string;
  severity: string;
  publishedDate: string;
  isNew: boolean;
}

export default function RecentCertInAdvisories() {
  const [advisories, setAdvisories] = useState<Advisory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/cert-in?limit=5")
      .then((r) => r.json())
      .then((d) => setAdvisories(d.advisories || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] bg-white">
        <h3 className="text-sm font-semibold text-[#111827]">Recent CERT-In Advisories</h3>
        <Link href="/cert-in" className="text-xs text-[#C1121F] hover:underline flex items-center gap-1 font-bold">
          All Advisories <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="p-4 space-y-2.5">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse flex items-center gap-3 p-2 border border-slate-100 rounded-lg">
              <div className="w-8 h-8 bg-[#F3F4F6] rounded-md" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 bg-[#F3F4F6] w-1/3 rounded" />
                <div className="h-3 bg-[#F3F4F6] w-3/4 rounded" />
              </div>
            </div>
          ))
        ) : advisories.length === 0 ? (
          <div className="text-center py-6">
            <AlertTriangle className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2" />
            <p className="text-[#6B7280] text-xs font-bold">No advisories scanned yet</p>
          </div>
        ) : (
          advisories.map((adv) => (
            <div key={adv.id} className="flex items-start gap-3 p-2.5 rounded-lg border border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors relative">
              {adv.isNew && (
                <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-[#DC2626] rounded-full ring-2 ring-white animate-pulse" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold font-mono text-[#C1121F] bg-[#C1121F]/5 px-1.5 py-0.5 rounded border border-[#C1121F]/10">
                    {adv.advisoryId}
                  </span>
                  <span className={cn(
                    "text-[8px] font-black uppercase px-1 rounded border",
                    adv.severity === "CRITICAL" && "bg-red-50 text-red-700 border-red-200",
                    adv.severity === "HIGH" && "bg-orange-50 text-orange-700 border-orange-200",
                    adv.severity === "MEDIUM" && "bg-yellow-50 text-yellow-700 border-yellow-200",
                    adv.severity === "LOW" && "bg-green-50 text-green-700 border-green-200"
                  )}>
                    {adv.severity}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#111827] mt-1.5 leading-snug line-clamp-2">
                  {adv.title}
                </p>
                <p className="text-[10px] text-[#6B7280] mt-1">
                  {new Date(adv.publishedDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
