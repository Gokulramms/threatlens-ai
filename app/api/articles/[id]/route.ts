// app/api/articles/[id]/route.ts - Article detail

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        analysis: true,
        iocs: true,
        cves: { include: { cve: true } },
        actors: { include: { actor: true } },
        mitreMapping: { include: { technique: true } },
      },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Mark as read
    await prisma.article.update({ where: { id }, data: { isRead: true } });

    return NextResponse.json(article);
  } catch (err) {
    console.error("[Articles] Error:", err);
    return NextResponse.json({ error: "Failed to fetch article" }, { status: 500 });
  }
}
