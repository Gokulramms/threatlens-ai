// app/api/reports/route.ts - Executive daily briefing reports

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateDailyReport } from "@/lib/ai/ollama";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.report.count(),
    ]);

    return NextResponse.json({
      reports,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    // Gather today's data
    const [articles, cves] = await Promise.all([
      prisma.article.findMany({
        where: { publishedAt: { gte: yesterday } },
        include: { analysis: { select: { executiveSummary: true } } },
        orderBy: [{ severity: "asc" }, { publishedAt: "desc" }],
        take: 50,
      }),
      prisma.cVE.findMany({
        where: {
          OR: [
            { severity: "CRITICAL" },
            { isExploited: true },
            { isKev: true },
          ],
          createdAt: { gte: yesterday },
        },
        take: 20,
      }),
    ]);

    const stats = {
      totalArticles: articles.length,
      criticalCount: articles.filter((a) => a.severity === "CRITICAL").length,
      highCount: articles.filter((a) => a.severity === "HIGH").length,
      mediumCount: articles.filter((a) => a.severity === "MEDIUM").length,
      lowCount: articles.filter((a) => a.severity === "LOW").length,
      newCVEs: cves.length,
      activeActors: await prisma.threatActor.count({
        where: { lastSeen: { gte: yesterday } },
      }),
    };

    const articleSummaries = articles.map((a) => ({
      title: a.title,
      summary: a.analysis?.executiveSummary || a.summary || "",
      severity: a.severity,
      category: a.category,
    }));

    const cveSummaries = cves.map((c) => ({
      cveId: c.cveId,
      description: c.description,
      cvssScore: c.cvssScore,
      isExploited: c.isExploited,
    }));

    let reportContent: Record<string, unknown>;

    const ollamaUrl = process.env.OLLAMA_URL || "http://localhost:11434";
    if (ollamaUrl) {
      reportContent = await generateDailyReport(articleSummaries, cveSummaries, stats) as Record<string, unknown>;
    } else {
      // Fallback report without AI
      reportContent = {
        title: `Daily Threat Intelligence Briefing - ${today.toISOString().split("T")[0]}`,
        date: today.toISOString().split("T")[0],
        executiveBriefing: `Today's threat landscape includes ${articles.length} new articles with ${stats.criticalCount} critical severity items requiring immediate attention. ${stats.newCVEs} new vulnerabilities were tracked.`,
        topThreats: articles.slice(0, 5).map((a) => ({
          title: a.title,
          severity: a.severity,
          summary: a.summary?.slice(0, 200) || "See full article for details.",
          recommendedAction: "Review the linked article and assess impact on your environment.",
        })),
        criticalCVEs: cveSummaries.slice(0, 5),
        emergingCampaigns: [],
        recommendedActions: [
          "Review critical severity articles immediately",
          "Patch systems affected by exploited CVEs",
          "Update threat intelligence feeds",
          "Brief security team on emerging threats",
        ],
        threatStats: stats,
      };
    }

    const report = await prisma.report.create({
      data: {
        title: reportContent.title as string,
        type: "DAILY",
        content: JSON.stringify(reportContent),
        dateFrom: yesterday,
        dateTo: today,
      },
    });

    return NextResponse.json({ report, content: reportContent });
  } catch (err) {
    console.error("[Reports] Error:", err);
    return NextResponse.json({ error: `Failed to generate report: ${err}` }, { status: 500 });
  }
}
