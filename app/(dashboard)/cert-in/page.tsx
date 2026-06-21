"use client";
import { useEffect, useState, Suspense } from "react";
import Header from "@/components/Header";
import { AlertTriangle, ExternalLink, Calendar, ShieldAlert, CheckCircle, Search, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { jsPDF } from "jspdf";

interface Advisory {
  id: string;
  advisoryId: string;
  title: string;
  severity: string;
  publishedDate: string;
  year: number;
  isNew: boolean;
  link: string;
  mitreTechniques: string | null;
}

function CertInAdvisoriesContent() {
  const [advisories, setAdvisories] = useState<Advisory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState<number | "ALL">("ALL");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const fetchAdvisories = async () => {
    try {
      const res = await fetch("/api/cert-in");
      if (res.ok) {
        const data = await res.json();
        setAdvisories(data.advisories || []);
      }
    } catch (err) {
      console.error("Error loading CERT-In advisories:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisories();

    // Listen for clear events from Header
    const handleCleared = () => {
      fetchAdvisories();
    };
    window.addEventListener("certin-notifications-cleared", handleCleared);

    // Read initial ?id= from URL
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) {
      setHighlightedId(id);
    }

    return () => {
      window.removeEventListener("certin-notifications-cleared", handleCleared);
    };
  }, []);

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/cert-in", { method: "POST" });
      if (res.ok) {
        fetchAdvisories();
      }
    } catch (err) {
      console.error("Error clearing notifications:", err);
    }
  };

  const handleExportPDF = (adv: Advisory) => {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      // Corporate Header Styling
      doc.setFillColor(193, 18, 31); // #C1121F - Primary corporate red
      doc.rect(0, 0, 210, 35, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("SIGMOID ANALYTICS ENTERPRISE", 15, 18);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("AUTOMATED SOC THREAT ADVISORY BRIEFING", 15, 26);

      // Body Content
      doc.setTextColor(17, 24, 39); // #111827 - Dark body text
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(`Advisory ID: ${adv.advisoryId}`, 15, 50);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Published Date: ${new Date(adv.publishedDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })}`, 15, 56);
      doc.text(`Threat Severity: ${adv.severity}`, 15, 62);

      // Mapped MITRE Techniques
      let techniquesStr = "None mapped";
      if (adv.mitreTechniques) {
        try {
          const parsed = JSON.parse(adv.mitreTechniques);
          if (parsed.length > 0) techniquesStr = parsed.join(", ");
        } catch {}
      }
      doc.text(`Mapped MITRE ATT&CK Techniques: ${techniquesStr}`, 15, 68);

      // Horizontal Divider Line
      doc.setDrawColor(229, 231, 235);
      doc.line(15, 75, 195, 75);

      // Title Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Threat Vector & Advisory Title:", 15, 85);

      // Wrapping title text
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      const titleLines = doc.splitTextToSize(adv.title, 180);
      doc.text(titleLines, 15, 92);

      // Recommended Action Checklist
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      const verticalOffset = 92 + (titleLines.length * 6) + 10;
      doc.text("SOC Analysis & Immediate Actions Recommended:", 15, verticalOffset);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const recommendations = [
        "1. Conduct active vulnerability scans to identify any affected corporate endpoints or servers.",
        "2. Apply patches or updates recommended by vendors referenced in the official CERT-In advisory.",
        "3. Review network traffic logs for indicators of compromise (IOCs) associated with this vector.",
        "4. Educate SOC Tier 1 analysts to flag incoming events matching these MITRE ATT&CK signatures.",
        "5. Restrict public network access to exposed interfaces related to these technologies."
      ];

      let yPos = verticalOffset + 8;
      recommendations.forEach((rec) => {
        const wrappedRec = doc.splitTextToSize(rec, 180);
        doc.text(wrappedRec, 15, yPos);
        yPos += (wrappedRec.length * 5) + 2;
      });

      // Footer divider
      doc.setDrawColor(229, 231, 235);
      doc.line(15, 260, 195, 260);

      // Footer Metadata
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text("Confidential - Internal Security Operations Center Use Only", 15, 268);
      doc.text(`Source: CERT-In Advisory Database (${adv.link.slice(0, 50)}...)`, 15, 273);
      doc.text(`Generated by Sigmoid Analytics Enterprise on ${new Date().toLocaleString()}`, 15, 278);

      // Download the PDF file
      doc.save(`Sigmoid-Analytics-Advisory-${adv.advisoryId}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    }
  };

  // Get unique years in database
  const years = Array.from(new Set(advisories.map((a) => a.year))).sort((a, b) => b - a);

  // Filtered advisories
  const filtered = advisories.filter((a) => {
    const matchesSearch = 
      a.advisoryId.toLowerCase().includes(search.toLowerCase()) ||
      a.title.toLowerCase().includes(search.toLowerCase());
    const matchesSeverity = severityFilter === "ALL" || a.severity === severityFilter;
    const matchesYear = selectedYear === "ALL" || a.year === selectedYear;
    return matchesSearch && matchesSeverity && matchesYear;
  });

  // Calculate quick stats
  const totalCount = advisories.length;
  const newCount = advisories.filter((a) => a.isNew).length;
  const criticalCount = advisories.filter((a) => a.severity === "CRITICAL" || a.severity === "HIGH").length;

  return (
    <div className="flex flex-col min-h-full bg-[#F8F9FA] text-[#111827]">
      <Header 
        title="CERT-In Advisories" 
        subtitle="National cybersecurity vulnerability listings and security advisory feed from India" 
      />

      <div className="flex-1 p-8 space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-[#6B7280] font-bold uppercase tracking-wider">Total Active Advisories</p>
              <h3 className="text-3xl font-black text-[#111827] mt-1">{totalCount}</h3>
            </div>
            <div className="w-12 h-12 bg-[#F3F4F6] rounded-lg flex items-center justify-center text-[#4B5563]">
              <Calendar className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-[#6B7280] font-bold uppercase tracking-wider">High / Critical Alerts</p>
              <h3 className="text-3xl font-black text-[#C1121F] mt-1">{criticalCount}</h3>
            </div>
            <div className="w-12 h-12 bg-[#C1121F]/10 rounded-lg flex items-center justify-center text-[#C1121F]">
              <ShieldAlert className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-[#6B7280] font-bold uppercase tracking-wider">New Alerts (Unread)</p>
              <div className="flex items-center gap-3">
                <h3 className="text-3xl font-black text-[#DC2626] mt-1">{newCount}</h3>
                {newCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-[10px] bg-[#DC2626]/10 text-[#DC2626] font-bold px-2 py-1 rounded border border-[#DC2626]/20 hover:bg-[#DC2626]/20 transition-colors mt-2"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>
            <div className="w-12 h-12 bg-[#DC2626]/10 rounded-lg flex items-center justify-center text-[#DC2626]">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID or title..."
              className="w-full bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg px-4 py-2 pl-9 text-sm font-medium outline-none focus:border-[#C1121F] focus:ring-1 focus:ring-[#C1121F]/30 text-[#111827]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Severity Filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wider outline-none text-[#4B5563]"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>

            {/* Year Filters */}
            <div className="flex bg-[#F8F9FA] border border-[#E5E7EB] p-1 rounded-lg">
              <button
                onClick={() => setSelectedYear("ALL")}
                className={cn(
                  "px-3 py-1 text-xs font-bold rounded-md transition-all",
                  selectedYear === "ALL" 
                    ? "bg-white text-[#C1121F] shadow-sm border border-[#E5E7EB]" 
                    : "text-[#6B7280] hover:text-[#111827]"
                )}
              >
                All Years
              </button>
              {years.map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={cn(
                    "px-3 py-1 text-xs font-bold rounded-md transition-all",
                    selectedYear === yr 
                      ? "bg-white text-[#C1121F] shadow-sm border border-[#E5E7EB]" 
                      : "text-[#6B7280] hover:text-[#111827]"
                  )}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* List of advisories */}
        {loading ? (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-12 text-center shadow-sm">
            <div className="animate-spin w-8 h-8 border-2 border-[#C1121F] border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-sm font-medium text-[#6B7280]">Loading advisories from database...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-12 text-center shadow-sm">
            <AlertTriangle className="w-12 h-12 text-[#9CA3AF] mx-auto mb-3" />
            <p className="text-sm font-bold text-[#4B5563]">No advisories found</p>
            <p className="text-xs text-[#6B7280] mt-1">Try resetting your filters or search term</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((adv) => {
              const isHighlighted = highlightedId === adv.id;
              let mappedMitre: string[] = [];
              if (adv.mitreTechniques) {
                try {
                  mappedMitre = JSON.parse(adv.mitreTechniques);
                } catch (e) {
                  // silent fail
                }
              }
              
              return (
                <div
                  key={adv.id}
                  id={`advisory-${adv.id}`}
                  className={cn(
                    "bg-white border rounded-xl p-5 shadow-sm transition-all duration-300 relative group hover:shadow-md",
                    adv.isNew ? "border-l-4 border-l-[#DC2626] border-[#E5E7EB] bg-[#DC2626]/5" : "border-[#E5E7EB]",
                    isHighlighted && "ring-2 ring-[#C1121F] bg-[#C1121F]/5 border-l-4 border-l-[#C1121F]"
                  )}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      {/* ID and Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#C1121F] uppercase bg-[#C1121F]/5 px-2 py-0.5 rounded border border-[#C1121F]/10">
                          {adv.advisoryId}
                        </span>
                        
                        <span className={cn(
                          "text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border",
                          adv.severity === "CRITICAL" && "bg-red-50 text-red-700 border-red-200",
                          adv.severity === "HIGH" && "bg-orange-50 text-orange-700 border-orange-200",
                          adv.severity === "MEDIUM" && "bg-yellow-50 text-yellow-700 border-yellow-200",
                          adv.severity === "LOW" && "bg-green-50 text-green-700 border-green-200"
                        )}>
                          {adv.severity} Severity
                        </span>

                        {adv.isNew && (
                          <span className="text-[10px] font-black uppercase bg-[#DC2626] text-white px-2 py-0.5 rounded animate-pulse">
                            NEW ALERT
                          </span>
                        )}

                        <span className="text-xs text-[#6B7280] font-medium flex items-center gap-1.5 ml-2">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(adv.publishedDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                          })}
                        </span>
                      </div>

                      {/* Title */}
                      <h4 className="text-base font-bold text-[#111827] group-hover:text-[#C1121F] transition-colors leading-snug">
                        {adv.title}
                      </h4>

                      {/* AI-Mapped MITRE techniques */}
                      {mappedMitre.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                          <span className="text-[9px] font-bold text-[#6B7280] uppercase tracking-wider mr-1">AI-Mapped MITRE:</span>
                          {mappedMitre.map((tech) => (
                            <span key={tech} className="text-[9px] font-mono font-bold bg-[#F3F4F6] text-[#4B5563] px-2 py-0.5 rounded border border-[#E5E7EB]">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleExportPDF(adv)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C1121F] hover:bg-[#C1121F]/5 px-3 py-1.5 rounded-lg border border-[#C1121F]/20 bg-white transition-colors"
                        title="Export SOC Briefing PDF"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Export PDF
                      </button>
                      <a
                        href={adv.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4B5563] hover:text-[#C1121F] px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white transition-colors"
                      >
                        Source Advisory
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CertInAdvisoriesPage() {
  return (
    <Suspense fallback={
      <div className="bg-[#F8F9FA] min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#C1121F] border-t-transparent rounded-full" />
      </div>
    }>
      <CertInAdvisoriesContent />
    </Suspense>
  );
}
