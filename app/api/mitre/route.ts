// app/api/mitre/route.ts - MITRE ATT&CK techniques

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const techniqueId = searchParams.get("techniqueId");
    
    if (techniqueId) {
      const technique = await prisma.mitreTechnique.findUnique({
        where: { techniqueId },
        include: {
          articles: {
            include: {
              article: {
                select: {
                  id: true,
                  title: true,
                  source: true,
                  severity: true,
                  url: true,
                  publishedAt: true,
                }
              }
            },
            orderBy: {
              article: {
                publishedAt: "desc"
              }
            }
          }
        }
      });
      return NextResponse.json(technique);
    }

    const tactic = searchParams.get("tactic");
    const search = searchParams.get("q");

    const where: Record<string, unknown> = {};
    if (tactic) where.tactic = tactic;
    if (search) {
      where.OR = [
        { techniqueId: { contains: search } },
        { name: { contains: search } },
      ];
    }

    const techniques = await prisma.mitreTechnique.findMany({
      where,
      include: {
        _count: { select: { articles: true } },
      },
      orderBy: { articles: { _count: "desc" } },
    });

    // Group by tactic
    const byTactic: Record<string, typeof techniques> = {};
    for (const t of techniques) {
      if (!byTactic[t.tactic]) byTactic[t.tactic] = [];
      byTactic[t.tactic].push(t);
    }

    return NextResponse.json({ techniques, byTactic });
  } catch (err) {
    console.error("[MITRE] Error:", err);
    return NextResponse.json({ error: "Failed to fetch MITRE data" }, { status: 500 });
  }
}

