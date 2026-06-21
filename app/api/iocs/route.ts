// app/api/iocs/route.ts - IOC search and browse

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const type = searchParams.get("type");
    const search = searchParams.get("q");

    const where: Record<string, unknown> = {};
    if (type) where.type = type.toUpperCase();
    if (search) {
      where.value = { contains: search };
    }

    const [iocs, total] = await Promise.all([
      prisma.iOC.findMany({
        where,
        include: {
          article: { select: { id: true, title: true, source: true, severity: true } },
        },
        orderBy: [{ count: "desc" }, { lastSeen: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.iOC.count({ where }),
    ]);

    // Also return count by type
    const typeCounts = await prisma.iOC.groupBy({
      by: ["type"],
      _count: { type: true },
      orderBy: { _count: { type: "desc" } },
    });

    return NextResponse.json({
      iocs,
      typeCounts: typeCounts.map((t) => ({ type: t.type, count: t._count.type })),
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error("[IOCs] Error:", err);
    return NextResponse.json({ error: "Failed to fetch IOCs" }, { status: 500 });
  }
}
