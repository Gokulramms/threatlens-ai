"use client";
// app/(dashboard)/home/page.tsx - Platform Home overview page

import Header from "@/components/Header";
import { AlertCircle, CheckCircle, Target, Shield, HelpCircle, ShieldAlert } from "lucide-react";

export default function HomePage() {
  const challenges = [
    "Threat intelligence scattered across multiple sources",
    "Manual IOC extraction and enrichment from threat reports",
    "Time-consuming VirusTotal reputation checks",
    "Delayed identification of emerging threats and campaigns",
    "Limited visibility into MITRE ATT&CK technique coverage",
    "Manual tracking of CERT-In and vulnerability advisories",
    "Analyst fatigue caused by repetitive triage tasks",
    "Slow conversion of threat intelligence into actionable security insights",
    "Executive reporting requires significant analyst effort",
    "Knowledge remains siloed and difficult to query"
  ];

  const helps = [
    "Automated Threat Intelligence Collection",
    "Real-Time IOC Extraction & Enrichment",
    "VirusTotal Reputation & Threat Validation",
    "MITRE ATT&CK Technique Mapping",
    "CERT-In Advisory Monitoring",
    "Threat Prioritization & Risk Scoring",
    "AI-Powered Threat Analysis",
    "RAG-Based Threat Investigation Assistant",
    "Automated Executive Intelligence Reports",
    "Email-Based Threat Intelligence Distribution",
    "Centralized Threat Visibility & Correlation",
    "Accelerated Threat Triage and Incident Response"
  ];

  const outcomes = [
    "Reduced Analyst Fatigue",
    "Faster Threat Detection & Investigation",
    "Improved Detection Coverage",
    "Actionable Threat Intelligence",
    "Better Vulnerability Awareness",
    "Enhanced SOC Operational Efficiency",
    "Intelligence-to-Detection Automation",
    "Threat Intelligence Operationalization"
  ];

  return (
    <div className="flex flex-col min-h-full bg-slate-50/30">
      <Header 
        title="Cyber Threat Intelligence Automation Platform" 
        subtitle="Sigmoid Analytics operational overview and intelligence value mapping" 
      />

      <div className="flex-1 p-8 max-w-7xl mx-auto w-full">
        {/* Top Hero Section */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 mb-8 shadow-xs flex items-start gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl flex-shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Platform Purpose</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Sigmoid Analytics operationalizes threat intelligence by automating collection, enrichment, and analysis. 
              By mapping techniques to the MITRE ATT&CK framework and generating AI-assisted daily executive briefings, the platform bridges the gap between raw intelligence and direct security actions.
            </p>
          </div>
        </div>

        {/* 3-Column Comparison Grid (Left-to-Right Manner) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch mb-8">
          {/* Challenges Column */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col hover:border-red-200/80 transition-all">
            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
              <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Challenges Without Automation</h3>
                <p className="text-[10px] text-slate-500 font-medium mt-0.5">MANUAL OPERATIONS GAPS</p>
              </div>
            </div>
            <ul className="space-y-3.5 flex-1">
              {challenges.map((item, index) => (
                <li key={index} className="flex items-start gap-3 text-xs text-slate-700 font-medium leading-relaxed">
                  <span className="text-red-500 text-xs flex-shrink-0 mt-0.5">🔴</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Solutions/Helps Column */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col hover:border-green-200/80 transition-all">
            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
              <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">How This Platform Helps</h3>
                <p className="text-[10px] text-green-600 font-bold mt-0.5">AUTOMATION FEATURES</p>
              </div>
            </div>
            <ul className="space-y-3.5 flex-1">
              {helps.map((item, index) => (
                <li key={index} className="flex items-start gap-3 text-xs text-slate-700 font-medium leading-relaxed">
                  <span className="text-green-500 text-xs flex-shrink-0 mt-0.5">✅</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Outcomes Column */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col hover:border-blue-200/80 transition-all">
            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Security Outcomes</h3>
                <p className="text-[10px] text-blue-600 font-bold mt-0.5">SOC OPERATIONS IMPACT</p>
              </div>
            </div>
            <ul className="space-y-3.5 flex-1">
              {outcomes.map((item, index) => (
                <li key={index} className="flex items-start gap-3 text-xs text-slate-700 font-medium leading-relaxed">
                  <span className="text-blue-500 text-xs flex-shrink-0 mt-0.5">🎯</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Action/Value statement Banner */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 text-center shadow-xs border border-slate-800">
          <p className="text-sm font-bold tracking-wide uppercase text-red-500">Platform Mission</p>
          <h3 className="text-base font-extrabold mt-2 tracking-tight">
            Turning Threat Intelligence into Actionable Security Operations.
          </h3>
        </div>
      </div>
    </div>
  );
}
