// app/api/stats/route.ts - Dashboard statistics

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkAndSendUnsentAlerts } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Check for unsent unread advisories and email them asynchronously on app load/dashboard refresh
    checkAndSendUnsentAlerts().catch((err) =>
      console.error("[Stats] Unsent alerts check failed:", err)
    );

    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalArticles,
      articles24h,
      criticalCount,
      highCount,
      mediumCount,
      lowCount,
      totalIOCs,
      totalMitre,
      recentByCategory,
      severityTrend,
      topSources,
      totalCertIn,
      newCertIn,
    ] = await Promise.all([
      prisma.article.count(),
      prisma.article.count({ where: { publishedAt: { gte: last24h } } }),
      prisma.article.count({ where: { severity: "CRITICAL" } }),
      prisma.article.count({ where: { severity: "HIGH" } }),
      prisma.article.count({ where: { severity: "MEDIUM" } }),
      prisma.article.count({ where: { severity: "LOW" } }),
      prisma.iOC.count(),
      prisma.mitreTechnique.count(),
      prisma.article.groupBy({
        by: ["category"],
        _count: { category: true },
        where: { publishedAt: { gte: last7d } },
        orderBy: { _count: { category: "desc" } },
        take: 10,
      }),
      prisma.article.groupBy({
        by: ["severity"],
        _count: { severity: true },
        where: { publishedAt: { gte: last7d } },
      }),
      prisma.article.groupBy({
        by: ["source"],
        _count: { source: true },
        orderBy: { _count: { source: "desc" } },
        take: 8,
      }),
      prisma.certInAdvisory.count(),
      prisma.certInAdvisory.count({ where: { isNew: true } }),
    ]);

    return NextResponse.json({
      articles: {
        total: totalArticles,
        last24h: articles24h,
        bySeverity: { critical: criticalCount, high: highCount, medium: mediumCount, low: lowCount },
      },
      iocs: { total: totalIOCs },
      certin: { total: totalCertIn, new: newCertIn },
      mitre: { total: totalMitre },
      trends: {
        byCategory: recentByCategory.map((r) => ({ category: r.category, count: r._count.category })),
        bySeverity: severityTrend.map((r) => ({ severity: r.severity, count: r._count.severity })),
        topSources: topSources.map((r) => ({ source: r.source, count: r._count.source })),
      },
    });
  } catch (err) {
    console.error("[Stats] Error:", err);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
