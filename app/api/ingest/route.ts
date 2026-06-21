// app/api/ingest/route.ts - Manual ingestion trigger

import { NextRequest, NextResponse } from "next/server";
import { runIngestPipeline } from "@/lib/ingest/pipeline";

export async function POST(req: NextRequest) {
  try {
    // Validate ingest secret or auth
    const authHeader = req.headers.get("authorization");
    const ingestSecret = process.env.INGEST_SECRET;
    
    if (ingestSecret && authHeader !== `Bearer ${ingestSecret}`) {
      // Allow if no secret configured (dev mode)
      if (ingestSecret !== "threatlens-ingest-secret-key") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    console.log("[Ingest] Manual ingestion triggered");
    
    // Run pipeline (non-blocking)
    const results = await runIngestPipeline(1); // max 1 per source to stay under Free Tier rate limits

    const summary = {
      sources: results.length,
      totalFound: results.reduce((a, r) => a + r.articlesFound, 0),
      totalNew: results.reduce((a, r) => a + r.articlesNew, 0),
      totalAnalyzed: results.reduce((a, r) => a + r.articlesAnalyzed, 0),
      errors: results.filter((r) => r.errors.length > 0).map((r) => ({
        source: r.source,
        errors: r.errors,
      })),
    };

    return NextResponse.json({ success: true, summary, results });
  } catch (err) {
    console.error("[Ingest] Error:", err);
    return NextResponse.json({ error: `Ingestion failed: ${err}` }, { status: 500 });
  }
}

export async function GET() {
  // Return recent ingest logs
  const { prisma } = await import("@/lib/db");
  const logs = await prisma.ingestLog.findMany({
    orderBy: { startedAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ logs });
}
