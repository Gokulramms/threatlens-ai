"use client";
// app/(dashboard)/reports/page.tsx - Executive Reports

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { FileText, Download, Plus, Calendar, Shield, AlertTriangle, CheckCircle, Loader2, Mail, ChevronLeft, ChevronRight } from "lucide-react";
import { timeAgo } from "@/lib/utils";

interface Report {
  id: string;
  title: string;
  type: string;
  dateFrom: string;
  dateTo: string;
  createdAt: string;
  content: string;
}

interface ReportContent {
  executiveBriefing: string;
  topThreats: { title: string; severity: string; summary: string; recommendedAction: string }[];
  criticalCVEs: { cveId: string; description: string; cvssScore: number | null; isExploited: boolean }[];
  emergingCampaigns: { name: string; actor: string; summary: string }[];
  recommendedActions: string[];
  threatStats: { totalArticles: number; criticalCount: number; highCount: number; newCVEs: number; activeActors: number };
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selected, setSelected] = useState<{ report: Report; content: ReportContent } | null>(null);
  const [emailing, setEmailing] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    fetch("/api/reports")
      .then((r) => r.json())
      .then((d) => setReports(d.reports || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const generateReport = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/reports", { method: "POST" });
      const data = await res.json();
      if (data.report) {
        setReports((prev) => [data.report, ...prev]);
        setSelected({ report: data.report, content: data.content });
      }
    } catch (err) {
      console.error("Failed to generate report:", err);
    } finally {
      setGenerating(false);
    }
  };

  const viewReport = (report: Report) => {
    try {
      const content = JSON.parse(report.content) as ReportContent;
      setSelected({ report, content });
    } catch {
      console.error("Failed to parse report content");
    }
  };

  const exportPDF = async () => {
    if (!selected) return;
    const { default: jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 297, "F");
    
    doc.setTextColor(248, 250, 252);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("ThreatLens AI", 20, 25);
    
    doc.setFontSize(14);
    doc.setTextColor(148, 163, 184);
    doc.text(selected.report.title, 20, 35);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated: ${new Date(selected.report.createdAt).toLocaleString()}`, 20, 45);
    
    doc.setFontSize(12);
    doc.setTextColor(248, 250, 252);
    doc.setFont("helvetica", "bold");
    doc.text("Executive Briefing", 20, 60);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(203, 213, 225);
    const briefingLines = doc.splitTextToSize(selected.content.executiveBriefing, 170);
    doc.text(briefingLines, 20, 70);
    
    let y = 70 + briefingLines.length * 5 + 15;
    
    if (selected.content.recommendedActions?.length > 0) {
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(248, 250, 252);
      doc.text("Recommended Actions", 20, y);
      y += 8;
      
      selected.content.recommendedActions.forEach((action, i) => {
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(203, 213, 225);
        const actionLines = doc.splitTextToSize(`${i + 1}. ${action}`, 165);
        doc.text(actionLines, 20, y);
        y += actionLines.length * 5 + 3;
      });
    }
    
    doc.save(`ThreatLens-Report-${selected.report.dateFrom?.split("T")[0] || "report"}.pdf`);
  };

  const sendEmailReport = async () => {
    if (!selected) return;
    setEmailing(true);
    setEmailStatus(null);
    try {
      const res = await fetch("/api/reports/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: selected.report.id }),
      });
      const data = await res.json();
      if (res.ok) {
        setEmailStatus({ type: "success", message: "Report emailed successfully to gokulramms@gmail.com!" });
        setTimeout(() => setEmailStatus(null), 5000);
      } else {
        setEmailStatus({ type: "error", message: data.error || "Failed to send email" });
      }
    } catch (err) {
      console.error("Failed to email report:", err);
      setEmailStatus({ type: "error", message: "Failed to email report due to a network or server error." });
    } finally {
      setEmailing(false);
    }
  };

  const SEVERITY_COLORS: Record<string, string> = {
    CRITICAL: "text-red-600 font-extrabold", HIGH: "text-orange-600 font-bold", MEDIUM: "text-amber-600 font-bold", LOW: "text-green-600 font-bold",
  };

  return (
    <div className="flex flex-col min-h-full">
      <Header title="Executive Reports" subtitle="AI-generated daily threat intelligence briefings" />
      
      <div className="flex-1 p-6">
        <div className="flex justify-between items-center mb-5">
          <div className="text-sm text-slate-400">{reports.length} reports generated</div>
          <button onClick={generateReport} disabled={generating} className="btn-primary">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {generating ? "Generating..." : "Generate Daily Report"}
          </button>
        </div>

        <div className="flex gap-5 relative">
          {/* Sidebar Toggle Button */}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="absolute z-20 flex items-center justify-center w-5 h-12 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-r-md shadow-sm transition-all duration-300"
            style={{
              left: sidebarOpen ? '288px' : '0px',
              top: '20px'
            }}
            title={sidebarOpen ? "Collapse reports list" : "Expand reports list"}
          >
            {sidebarOpen ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>

          {/* Reports list */}
          <div 
            className="flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden"
            style={{
              width: sidebarOpen ? '288px' : '0px',
              opacity: sidebarOpen ? 1 : 0,
              marginRight: sidebarOpen ? '0px' : '-20px'
            }}
          >
            <div className="w-72 space-y-2">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)
              ) : reports.length === 0 ? (
                <div className="glass-card p-8 text-center">
                  <FileText className="w-10 h-10 text-slate-700 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">No reports yet</p>
                </div>
              ) : (
                reports.map((report) => (
                <button
                  key={report.id}
                  onClick={() => viewReport(report)}
                  className={`w-full glass-card p-4 text-left hover:border-blue-500/30 transition-all ${
                    selected?.report.id === report.id ? "border-blue-500/50 bg-blue-500/5" : ""
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <FileText className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{report.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 border border-blue-500/20 font-medium">{report.type}</span>
                        <span className="text-[10px] text-slate-500">{timeAgo(report.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </button>
                ))
              )}
            </div>
          </div>

          {/* Report viewer */}
          {selected ? (
            <div className="flex-1 glass-card p-6 overflow-auto animate-fade-in">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{selected.report.title}</h2>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-600">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(selected.report.createdAt).toLocaleString()}</span>
                  </div>
                  {emailStatus && (
                    <div className={`mt-2 text-xs px-2.5 py-1 rounded border ${
                      emailStatus.type === "success"
                        ? "bg-green-500/10 text-green-700 border-green-500/20"
                        : "bg-red-500/10 text-red-700 border-red-500/20"
                    }`}>
                      {emailStatus.message}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={sendEmailReport} disabled={emailing} className="btn-secondary gap-2 text-sm">
                    {emailing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                    {emailing ? "Emailing..." : "Email Report"}
                  </button>
                  <button onClick={exportPDF} className="btn-secondary gap-2 text-sm">
                    <Download className="w-4 h-4" /> Export PDF
                  </button>
                </div>
              </div>

              {/* Stats Bar */}
              {selected.content.threatStats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                  {[
                    { label: "Total Articles", value: selected.content.threatStats.totalArticles, color: "text-blue-400" },
                    { label: "Critical", value: selected.content.threatStats.criticalCount, color: "text-red-400" },
                    { label: "High", value: selected.content.threatStats.highCount, color: "text-orange-400" },
                    { label: "New CVEs", value: selected.content.threatStats.newCVEs, color: "text-yellow-400" },
                    { label: "Active Actors", value: selected.content.threatStats.activeActors, color: "text-purple-400" },
                  ].map((s) => (
                    <div key={s.label} className="glass-card p-3 text-center">
                      <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Executive Briefing */}
              <Section title="Executive Briefing" icon={Shield}>
                <p className="text-sm text-slate-800 leading-relaxed font-medium">{selected.content.executiveBriefing}</p>
              </Section>

              {/* Top Threats */}
              {selected.content.topThreats?.length > 0 && (
                <Section title="Top Threats" icon={AlertTriangle} className="mt-6">
                  <div className="space-y-3">
                    {selected.content.topThreats.map((t, i) => (
                      <div key={i} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`text-xs font-bold ${SEVERITY_COLORS[t.severity] || "text-slate-650"}`}>[{t.severity}]</span>
                          <h4 className="text-sm font-semibold text-slate-900">{t.title}</h4>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{t.summary}</p>
                        {t.recommendedAction && (
                          <p className="text-xs text-blue-700 font-medium mt-2">→ {t.recommendedAction}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* Recommended Actions */}
              {selected.content.recommendedActions?.length > 0 && (
                <Section title="Recommended Actions" icon={CheckCircle} className="mt-6">
                  <ol className="space-y-2">
                    {selected.content.recommendedActions.map((action, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-slate-800">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/15 text-blue-700 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                        {action}
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

              {/* Critical CVEs */}
              {selected.content.criticalCVEs?.length > 0 && (
                <Section title="Critical CVEs" icon={AlertTriangle} className="mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selected.content.criticalCVEs.map((cve, i) => (
                      <div key={i} className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs text-blue-700 font-bold">{cve.cveId}</span>
                          {cve.isExploited && <span className="text-[9px] px-1 bg-red-50 text-red-700 border border-red-200 rounded font-bold">EXPLOITED</span>}
                          {cve.cvssScore && <span className="text-xs text-orange-600 font-bold ml-auto">{cve.cvssScore}</span>}
                        </div>
                        <p className="text-xs text-slate-700 line-clamp-2">{cve.description}</p>
                      </div>
                    ))}
                  </div>
                </Section>
              )}
            </div>
          ) : (
            <div className="flex-1 glass-card p-12 text-center flex flex-col items-center justify-center">
              <FileText className="w-16 h-16 text-slate-700 mb-4" />
              <p className="text-slate-400 font-medium">Select a report to view</p>
              <p className="text-slate-600 text-sm mt-1">Or generate a new daily briefing</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children, className = "" }: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-200">
        <Icon className="w-4 h-4 text-blue-600" />
        {title}
      </h3>
      {children}
    </div>
  );
}
