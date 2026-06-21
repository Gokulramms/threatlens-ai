import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "100");
    const unreadOnly = searchParams.get("unread") === "true";

    const where: any = {};
    if (unreadOnly) {
      where.isNew = true;
    }

    const advisories = await prisma.certInAdvisory.findMany({
      where,
      orderBy: [
        { publishedDate: "desc" },
        { advisoryId: "desc" }
      ],
      take: limit,
    });

    return NextResponse.json({ advisories });
  } catch (err) {
    console.error("[CertIn API] GET error:", err);
    return NextResponse.json({ error: "Failed to fetch CERT-In advisories" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    // Mark all new advisories as read
    const result = await prisma.certInAdvisory.updateMany({
      where: { isNew: true },
      data: { isNew: false }
    });

    return NextResponse.json({ success: true, updatedCount: result.count });
  } catch (err) {
    console.error("[CertIn API] POST error:", err);
    return NextResponse.json({ error: "Failed to clear notifications" }, { status: 500 });
  }
}
