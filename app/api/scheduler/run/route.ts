// app/api/scheduler/run/route.ts - Cron job trigger

import { NextRequest, NextResponse } from "next/server";
import { runIngestPipeline } from "@/lib/ingest/pipeline";

export async function POST(req: NextRequest) {
  // Verify cron secret
  const auth = req.headers.get("authorization");
  const secret = process.env.INGEST_SECRET;
  
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    console.log(`[Scheduler] Hourly ingest triggered at ${new Date().toISOString()}`);
    const results = await runIngestPipeline(10);
    
    const summary = {
      timestamp: new Date().toISOString(),
      sources: results.length,
      totalNew: results.reduce((a, r) => a + r.articlesNew, 0),
      totalAnalyzed: results.reduce((a, r) => a + r.articlesAnalyzed, 0),
      errors: results.filter((r) => r.errors.length > 0).length,
    };

    return NextResponse.json({ success: true, summary });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
