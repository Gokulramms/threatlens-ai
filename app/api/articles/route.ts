// app/api/articles/route.ts - Articles list with filters

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const severity = searchParams.get("severity");
    const category = searchParams.get("category");
    const source = searchParams.get("source");
    const search = searchParams.get("q");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const sort = searchParams.get("sort") || "publishedAt";
    const order = (searchParams.get("order") || "desc") as "asc" | "desc";

    const where: Record<string, unknown> = {};

    if (severity) where.severity = severity.toUpperCase();
    if (category) where.category = category;
    if (source) where.source = { contains: source };
    if (from || to) {
      where.publishedAt = {};
      if (from) (where.publishedAt as Record<string, Date>).gte = new Date(from);
      if (to) (where.publishedAt as Record<string, Date>).lte = new Date(to);
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { summary: { contains: search } },
        { content: { contains: search } },
      ];
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        include: {
          analysis: {
            select: {
              executiveSummary: true,
              confidenceScore: true,
              threatActors: true,
              malwareFamilies: true,
            },
          },
          cves: { include: { cve: { select: { cveId: true, cvssScore: true } } }, take: 5 },
          actors: { include: { actor: { select: { name: true } } }, take: 3 },
          mitreMapping: { include: { technique: { select: { techniqueId: true, name: true, tactic: true } } }, take: 5 },
        },
        orderBy: { [sort]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.article.count({ where }),
    ]);

    return NextResponse.json({
      articles,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("[Articles] Error:", err);
    return NextResponse.json({ error: "Failed to fetch articles" }, { status: 500 });
  }
}
