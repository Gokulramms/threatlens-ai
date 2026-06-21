// lib/ai/ollama.ts - Local Ollama AI client

import { ThreatAnalysisSchema, ThreatAnalysisOutput, DailyReportSchema, DailyReportOutput } from "./schemas";
import { z } from "zod";

function getOllamaUrl(): string {
  return process.env.OLLAMA_URL || "http://localhost:11434";
}

function getOllamaModel(): string {
  return process.env.OLLAMA_MODEL || "qwen2.5:3b";
}

async function generateStructuredOutput<T>(
  prompt: string,
  schema: z.ZodType<T>
): Promise<T> {
  const url = `${getOllamaUrl()}/api/generate`;
  const model = getOllamaModel();

  const systemPrompt = `You are an expert cybersecurity threat intelligence analyst. 
You must respond with ONLY valid JSON that matches the required schema exactly.
Do not include any text before or after the JSON. Do not use markdown code blocks.
Analyze the provided content and extract accurate threat intelligence.`;

  const requestBody = {
    model: model,
    prompt: `${systemPrompt}\n\n${prompt}`,
    stream: false,
    format: "json",
    options: {
      temperature: 0.1,
      top_p: 0.8,
      num_predict: 4096
    }
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as any;
    const text = data.response.trim();
    
    // Strip markdown code blocks if present (just in case)
    const cleaned = text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned);
    return schema.parse(parsed);
  } catch (err) {
    console.error(`[Ollama] Failed to generate structured output:`, err);
    throw err;
  }
}

export async function analyzeArticle(
  title: string,
  content: string,
  url: string
): Promise<ThreatAnalysisOutput> {
  const prompt = `Analyze this cybersecurity article and extract comprehensive threat intelligence.

Article Title: ${title}
Article URL: ${url}
Article Content:
${content.slice(0, 8000)}

Return a JSON object with exactly this structure:
{
  "executiveSummary": "2-3 sentence non-technical summary",
  "technicalSummary": "Technical details for security analysts",
  "riskAssessment": "Risk and business impact assessment",
  "recommendedActions": ["action1", "action2", "action3"],
  "severity": "CRITICAL|HIGH|MEDIUM|LOW",
  "category": "Ransomware|Phishing|Malware|Data Breach|APT|Cloud Attack|Insider Threat|Supply Chain|Zero-Day|Vulnerability|General",
  "threatActors": ["actor names"],
  "malwareFamilies": ["malware names"],
  "attackCampaigns": ["campaign names"],
  "exploitedTechnologies": ["technology names"],
  "cveIds": ["CVE-2024-XXXXX"],
  "mitreAttack": [
    {
      "techniqueId": "T1566",
      "techniqueName": "Phishing",
      "tactic": "Initial Access",
      "description": "Why this technique applies"
    }
  ],
  "iocs": {
    "ipv4": [],
    "ipv6": [],
    "domains": [],
    "urls": [],
    "emails": [],
    "md5": [],
    "sha1": [],
    "sha256": []
  },
  "confidenceScore": 0.85,
  "tags": ["relevant", "tags"]
}`;

  return generateStructuredOutput(prompt, ThreatAnalysisSchema);
}

export async function generateDailyReport(
  articles: Array<{ title: string; summary: string; severity: string; category: string }>,
  cves: Array<{ cveId: string; description: string; cvssScore: number | null; isExploited: boolean }>,
  stats: {
    totalArticles: number;
    criticalCount: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
    newCVEs: number;
    activeActors: number;
  }
): Promise<DailyReportOutput> {
  const today = new Date().toISOString().split("T")[0];
  
  const prompt = `Generate a comprehensive daily cybersecurity threat intelligence briefing for ${today}.

Today's Article Summary (${articles.length} articles):
${articles.slice(0, 20).map((a, i) => `${i + 1}. [${a.severity}] ${a.title}: ${a.summary}`).join("\n")}

Critical CVEs (${cves.length} total):
${cves.slice(0, 10).map((c) => `- ${c.cveId} (CVSS: ${c.cvssScore || "N/A"}, Exploited: ${c.isExploited}): ${c.description.slice(0, 100)}`).join("\n")}

Stats: ${JSON.stringify(stats)}

Return a JSON daily report object with:
{
  "title": "Daily Threat Intelligence Briefing - ${today}",
  "date": "${today}",
  "executiveBriefing": "comprehensive executive summary paragraph",
  "topThreats": [{"title": "...", "severity": "...", "summary": "...", "recommendedAction": "..."}],
  "criticalCVEs": [{"cveId": "...", "description": "...", "cvssScore": 0, "isExploited": false}],
  "emergingCampaigns": [{"name": "...", "actor": "...", "summary": "..."}],
  "recommendedActions": ["action1", "action2"],
  "threatStats": ${JSON.stringify(stats)}
}`;

  return generateStructuredOutput(prompt, DailyReportSchema);
}

export async function answerThreatQuery(
  query: string,
  context: string
): Promise<{ answer: string; followUpQuestions: string[] }> {
  const url = `${getOllamaUrl()}/api/generate`;
  const model = getOllamaModel();

  const prompt = `You are Sigmoid Analytics AI, an expert cybersecurity analyst assistant. 
Answer the following security analyst query using the provided threat intelligence context.
Be specific, technical, and actionable. Format your response clearly.

Query: ${query}

Threat Intelligence Context:
${context}

Respond in JSON format:
{
  "answer": "Your detailed answer here",
  "followUpQuestions": ["question1", "question2", "question3"]
}`;

  const requestBody = {
    model: model,
    prompt: prompt,
    stream: false,
    format: "json",
    options: {
      temperature: 0.3,
      num_predict: 2048
    }
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as any;
    const text = data.response.trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(text);
    return {
      answer: parsed.answer || "I could not generate a response.",
      followUpQuestions: parsed.followUpQuestions || [],
    };
  } catch (err) {
    console.error("[Ollama Chat Error]:", err);
    return {
      answer: "I encountered an error connecting to Ollama. Please ensure Ollama is running.",
      followUpQuestions: [],
    };
  }
}

export async function mapToMitreTechniques(title: string): Promise<string[]> {
  const url = `${getOllamaUrl()}/api/generate`;
  const model = getOllamaModel();

  const prompt = `Map this cybersecurity advisory title to a list of relevant MITRE ATT&CK technique IDs (e.g. T1566, T1190, T1059, T1078, T1021). Only include valid technique IDs that represent the threat.
Advisory: "${title}"

Respond in JSON format:
{
  "techniques": ["TXXXX", "TYYYY"]
}`;

  const requestBody = {
    model: model,
    prompt: prompt,
    stream: false,
    format: "json",
    options: {
      temperature: 0.1,
      num_predict: 256
    }
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (response.ok) {
      const data = await response.json() as any;
      const text = data.response.trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const parsed = JSON.parse(text);
      return parsed.techniques || [];
    }
  } catch (err) {
    console.error("[Ollama Mitre Mapping Error]:", err);
  }
  return [];
}
