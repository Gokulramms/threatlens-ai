// lib/ai/schemas.ts - Zod schemas for structured AI outputs

import { z } from "zod";

export const ThreatAnalysisSchema = z.object({
  executiveSummary: z.string().describe("A 2-3 sentence non-technical summary for executives"),
  technicalSummary: z.string().describe("Technical details of the threat for security analysts"),
  riskAssessment: z.string().describe("Assessment of the risk and potential business impact"),
  recommendedActions: z.array(z.string()).describe("List of 3-5 actionable recommendations"),
  severity: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).describe("Overall severity level"),
  category: z.enum([
    "Ransomware", "Phishing", "Malware", "Data Breach", "APT",
    "Cloud Attack", "Insider Threat", "Supply Chain", "Zero-Day",
    "Vulnerability", "General"
  ]).describe("Primary threat category"),
  threatActors: z.array(z.string()).describe("Named threat actors or groups mentioned"),
  malwareFamilies: z.array(z.string()).describe("Malware families or ransomware groups mentioned"),
  attackCampaigns: z.array(z.string()).describe("Named attack campaigns"),
  exploitedTechnologies: z.array(z.string()).describe("Technologies being exploited or targeted"),
  cveIds: z.array(z.string()).describe("CVE identifiers mentioned, e.g. CVE-2024-1234"),
  mitreAttack: z.array(z.object({
    techniqueId: z.string().describe("ATT&CK technique ID, e.g. T1566"),
    techniqueName: z.string().describe("ATT&CK technique name"),
    tactic: z.string().describe("ATT&CK tactic, e.g. Initial Access"),
    description: z.string().describe("Why this technique applies to the article"),
  })).describe("Mapped MITRE ATT&CK techniques"),
  iocs: z.object({
    ipv4: z.array(z.string()).default([]).describe("IPv4 addresses"),
    ipv6: z.array(z.string()).default([]).describe("IPv6 addresses"),
    domains: z.array(z.string()).default([]).describe("Domain names"),
    urls: z.array(z.string()).default([]).describe("Full URLs"),
    emails: z.array(z.string()).default([]).describe("Email addresses"),
    md5: z.array(z.string()).default([]).describe("MD5 hashes"),
    sha1: z.array(z.string()).default([]).describe("SHA1 hashes"),
    sha256: z.array(z.string()).default([]).describe("SHA256 hashes"),
  }).default({ ipv4: [], ipv6: [], domains: [], urls: [], emails: [], md5: [], sha1: [], sha256: [] }).describe("Indicators of compromise extracted from the article"),
  confidenceScore: z.number().min(0).max(1).describe("AI confidence in the analysis (0-1)"),
  tags: z.array(z.string()).describe("Relevant tags for categorization"),
});

export type ThreatAnalysisOutput = z.infer<typeof ThreatAnalysisSchema>;

export const CVEEnrichmentSchema = z.object({
  cveId: z.string(),
  description: z.string(),
  cvssScore: z.number().nullable(),
  severity: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"]),
  isExploited: z.boolean(),
  isKev: z.boolean(),
  affectedProducts: z.array(z.string()),
  patchAvailable: z.boolean(),
});

export type CVEEnrichmentOutput = z.infer<typeof CVEEnrichmentSchema>;

export const ChatResponseSchema = z.object({
  answer: z.string().describe("The assistant's response to the user's query"),
  sources: z.array(z.object({
    articleId: z.string(),
    title: z.string(),
    relevance: z.string(),
  })).describe("Source articles used to generate the answer"),
  followUpQuestions: z.array(z.string()).describe("Suggested follow-up questions"),
});

export type ChatResponseOutput = z.infer<typeof ChatResponseSchema>;

export const DailyReportSchema = z.object({
  title: z.string(),
  date: z.string(),
  executiveBriefing: z.string().describe("High-level executive summary of today's threat landscape"),
  topThreats: z.array(z.object({
    title: z.string(),
    severity: z.string(),
    summary: z.string(),
    recommendedAction: z.string(),
  })).describe("Top 5 threats of the day"),
  criticalCVEs: z.array(z.object({
    cveId: z.string(),
    description: z.string(),
    cvssScore: z.number().nullable(),
    isExploited: z.boolean(),
  })).describe("Critical CVEs requiring immediate attention"),
  emergingCampaigns: z.array(z.object({
    name: z.string(),
    actor: z.string(),
    summary: z.string(),
  })).describe("Newly identified attack campaigns"),
  recommendedActions: z.array(z.string()).describe("Prioritized list of defensive actions"),
  threatStats: z.object({
    totalArticles: z.number(),
    criticalCount: z.number(),
    highCount: z.number(),
    mediumCount: z.number(),
    lowCount: z.number(),
    newCVEs: z.number(),
    activeActors: z.number(),
  }),
});

export type DailyReportOutput = z.infer<typeof DailyReportSchema>;
