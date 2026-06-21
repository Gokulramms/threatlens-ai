// lib/ingest/pipeline.ts - Main ETL pipeline orchestrator

import { prisma } from "@/lib/db";
import { FEED_SOURCES } from "./sources";
import { parseRSSFeed, ParsedArticle } from "./rss";
import { analyzeArticle } from "@/lib/ai/ollama";
import { extractIOCs, extractCVEs } from "@/lib/ai/ioc-extractor";
import { ingestCertInAdvisories } from "./certin";
import { scanIOC } from "../virustotal";

export interface IngestResult {
  source: string;
  articlesFound: number;
  articlesNew: number;
  articlesAnalyzed: number;
  errors: string[];
  duration: number;
}

export async function runIngestPipeline(maxArticlesPerSource = 10): Promise<IngestResult[]> {
  const results: IngestResult[] = [];
  const enabledSources = FEED_SOURCES.filter((s) => s.enabled);

  for (const source of enabledSources) {
    const startTime = Date.now();
    const result: IngestResult = {
      source: source.name,
      articlesFound: 0,
      articlesNew: 0,
      articlesAnalyzed: 0,
      errors: [],
      duration: 0,
    };

    try {
      console.log(`[Pipeline] Ingesting: ${source.name}`);
      
      // Fetch articles from RSS
      const articles = await parseRSSFeed(source);
      result.articlesFound = articles.length;

      // Process each article
      for (const article of articles.slice(0, maxArticlesPerSource)) {
        try {
          await processArticle(article, result);
        } catch (err) {
          result.errors.push(`Article error: ${err}`);
        }
      }

      result.duration = Date.now() - startTime;

      // Log ingestion
      await prisma.ingestLog.create({
        data: {
          source: source.name,
          status: result.errors.length === 0 ? "SUCCESS" : "PARTIAL",
          articlesFound: result.articlesFound,
          articlesNew: result.articlesNew,
          errorMessage: result.errors.length > 0 ? result.errors.join("; ").slice(0, 500) : null,
          duration: result.duration,
          completedAt: new Date(),
        },
      });

    } catch (err) {
      result.errors.push(`Source error: ${err}`);
      result.duration = Date.now() - startTime;
      
      await prisma.ingestLog.create({
        data: {
          source: source.name,
          status: "FAILED",
          articlesFound: 0,
          articlesNew: 0,
          errorMessage: String(err).slice(0, 500),
          duration: result.duration,
          completedAt: new Date(),
        },
      }).catch(console.error);
    }

    results.push(result);
    
    // Rate limiting between sources (4 seconds to avoid Gemini Free Tier 15rpm limits)
    await new Promise((r) => setTimeout(r, 4000));
  }

  // Ingest CERT-In advisories (current year 2026)
  try {
    console.log("[Pipeline] Ingesting CERT-In advisories...");
    const { totalNew } = await ingestCertInAdvisories([2026]);
    console.log(`[Pipeline] CERT-In Ingestion completed. New: ${totalNew}`);
  } catch (err) {
    console.error("[Pipeline] CERT-In Ingestion failed:", err);
  }

  return results;
}

async function processArticle(article: ParsedArticle, result: IngestResult): Promise<void> {
  // Check for duplicate
  const existing = await prisma.article.findUnique({
    where: { url: article.url },
  });
  if (existing) return;

  // Save article first
  const saved = await prisma.article.create({
    data: {
      title: article.title,
      url: article.url,
      source: article.source,
      sourceLogo: article.sourceLogo,
      author: article.author,
      content: article.content?.slice(0, 50000),
      summary: article.summary?.slice(0, 1000),
      publishedAt: article.publishedAt,
    },
  });
  result.articlesNew++;

  // Extract IOCs from raw content using regex (fast, no API needed)
  const textForIOCs = `${article.title} ${article.content || ""}`;
  const iocs = extractIOCs(textForIOCs);
  const cveMatches = extractCVEs(textForIOCs);

  // Store regex-extracted IOCs
  await storeIOCs(saved.id, iocs);
  
  // Store CVEs found via regex
  await storeCVEs(saved.id, cveMatches);

  // AI analysis (Ollama is local)
  const ollamaUrl = process.env.OLLAMA_URL || "http://localhost:11434";
  if (ollamaUrl) {
    try {
      await analyzeAndEnrichArticle(saved.id, article);
      result.articlesAnalyzed++;
    } catch (err) {
      console.error(`[Pipeline] AI analysis failed for ${article.url}: ${err}`);
    }
  }
}

async function analyzeAndEnrichArticle(articleId: string, article: ParsedArticle): Promise<void> {
  const content = `${article.title}\n\n${article.content || article.summary || ""}`;
  
  const analysis = await analyzeArticle(article.title, content, article.url);

  // Update article with severity and category
  await prisma.article.update({
    where: { id: articleId },
    data: {
      severity: analysis.severity,
      category: analysis.category,
      tags: JSON.stringify(analysis.tags),
      isAnalyzed: true,
    },
  });

  // Save analysis
  await prisma.threatAnalysis.create({
    data: {
      articleId,
      executiveSummary: analysis.executiveSummary,
      technicalSummary: analysis.technicalSummary,
      riskAssessment: analysis.riskAssessment,
      recommendedActions: JSON.stringify(analysis.recommendedActions),
      threatActors: JSON.stringify(analysis.threatActors),
      malwareFamilies: JSON.stringify(analysis.malwareFamilies),
      attackCampaigns: JSON.stringify(analysis.attackCampaigns),
      exploitedTech: JSON.stringify(analysis.exploitedTechnologies),
      confidenceScore: analysis.confidenceScore,
    },
  });

  // Store AI-extracted IOCs (merge with regex-extracted)
  await storeIOCs(articleId, analysis.iocs);

  // Store AI-extracted CVEs
  await storeCVEs(articleId, analysis.cveIds);

  // Store MITRE techniques
  for (const technique of analysis.mitreAttack) {
    if (technique.techniqueId) {
      await upsertMitreTechnique(articleId, {
        techniqueId: technique.techniqueId,
        techniqueName: technique.techniqueName || "",
        tactic: technique.tactic || "",
        description: technique.description || "",
      });
    }
  }

  // Store threat actors
  for (const actorName of analysis.threatActors) {
    await upsertThreatActor(articleId, actorName);
  }
}

async function storeIOCs(
  articleId: string,
  iocs: { ipv4?: string[]; ipv6?: string[]; domains?: string[]; urls?: string[]; emails?: string[]; md5?: string[]; sha1?: string[]; sha256?: string[] }
): Promise<void> {
  const entries: Array<{ type: string; value: string }> = [];

  if (iocs.ipv4) entries.push(...iocs.ipv4.map((v) => ({ type: "IPv4", value: v })));
  if (iocs.ipv6) entries.push(...iocs.ipv6.map((v) => ({ type: "IPv6", value: v })));
  if (iocs.domains) entries.push(...iocs.domains.map((v) => ({ type: "DOMAIN", value: v })));
  if (iocs.urls) entries.push(...iocs.urls.map((v) => ({ type: "URL", value: v })));
  if (iocs.emails) entries.push(...iocs.emails.map((v) => ({ type: "EMAIL", value: v })));
  if (iocs.md5) entries.push(...iocs.md5.map((v) => ({ type: "MD5", value: v })));
  if (iocs.sha1) entries.push(...iocs.sha1.map((v) => ({ type: "SHA1", value: v })));
  if (iocs.sha256) entries.push(...iocs.sha256.map((v) => ({ type: "SHA256", value: v })));

  for (const entry of entries.slice(0, 50)) {
    try {
      const existing = await prisma.iOC.findUnique({
        where: { type_value: { type: entry.type, value: entry.value } }
      });
      
      let vtMalicious = 0;
      let vtTotal = 0;
      let vtLastScan: Date | null = null;
      
      // Only trigger VT scan if not scanned in the last 24 hours
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      if (!existing || !existing.vtLastScan || existing.vtLastScan < oneDayAgo) {
        console.log(`[VT Autopilot] Auto-scanning IOC: [${entry.type}] ${entry.value}`);
        const vtResult = await scanIOC(entry.value, entry.type);
        if (vtResult.success) {
          vtMalicious = vtResult.stats.malicious;
          vtTotal = vtResult.stats.malicious + vtResult.stats.suspicious + vtResult.stats.harmless + vtResult.stats.undetected;
          vtLastScan = new Date();
        }
      } else {
        vtMalicious = existing.vtMalicious;
        vtTotal = existing.vtTotal;
        vtLastScan = existing.vtLastScan;
      }
      
      await prisma.iOC.upsert({
        where: { type_value: { type: entry.type, value: entry.value } },
        create: { 
          ...entry, 
          articleId, 
          count: 1,
          vtMalicious,
          vtTotal,
          vtLastScan
        },
        update: { 
          count: { increment: 1 }, 
          lastSeen: new Date(),
          vtMalicious,
          vtTotal,
          vtLastScan
        },
      });
    } catch (err) {
      console.error(`[VT Autopilot] Failed scanning/saving IOC ${entry.value}:`, err);
    }
  }
}

async function storeCVEs(articleId: string, cveIds: string[]): Promise<void> {
  for (const cveId of cveIds.slice(0, 20)) {
    const cve = await prisma.cVE.upsert({
      where: { cveId },
      create: {
        cveId,
        description: `${cveId} - See linked article for details`,
        severity: "UNKNOWN",
      },
      update: {},
    });

    await prisma.articleCVE.upsert({
      where: { articleId_cveId: { articleId, cveId: cve.id } },
      create: { articleId, cveId: cve.id },
      update: {},
    }).catch(() => {});
  }
}

async function upsertMitreTechnique(
  articleId: string,
  technique: { techniqueId: string; techniqueName: string; tactic: string; description: string }
): Promise<void> {
  const mitre = await prisma.mitreTechnique.upsert({
    where: { techniqueId: technique.techniqueId },
    create: {
      techniqueId: technique.techniqueId,
      name: technique.techniqueName,
      tactic: technique.tactic,
      description: technique.description,
      isSubTechnique: technique.techniqueId.includes("."),
    },
    update: {},
  });

  await prisma.articleMitre.upsert({
    where: { articleId_techniqueId: { articleId, techniqueId: mitre.id } },
    create: { articleId, techniqueId: mitre.id },
    update: {},
  }).catch(() => {});
}

async function upsertThreatActor(articleId: string, actorName: string): Promise<void> {
  if (!actorName || actorName.length < 3) return;

  const actor = await prisma.threatActor.upsert({
    where: { name: actorName },
    create: {
      name: actorName,
      isActive: true,
      lastSeen: new Date(),
    },
    update: {
      lastSeen: new Date(),
    },
  });

  await prisma.articleActor.upsert({
    where: { articleId_actorId: { articleId, actorId: actor.id } },
    create: { articleId, actorId: actor.id },
    update: {},
  }).catch(() => {});
}
