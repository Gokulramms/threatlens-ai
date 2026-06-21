import { NextRequest, NextResponse } from "next/server";
import { scanIOC } from "@/lib/virustotal";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const value = searchParams.get("value");
    const type = searchParams.get("type");

    if (!value || !type) {
      return NextResponse.json({ error: "Missing value or type parameters" }, { status: 400 });
    }

    console.log(`[VirusTotal API] Scanning indicator: [${type}] ${value}`);
    const result = await scanIOC(value, type);

    if (result.success && result.source.includes("Live")) {
      const vtTotal = result.stats.malicious + result.stats.suspicious + result.stats.harmless + result.stats.undetected;
      await prisma.iOC.updateMany({
        where: { type, value },
        data: {
          vtMalicious: result.stats.malicious,
          vtTotal: vtTotal,
          vtLastScan: new Date(),
        }
      }).catch(console.error);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("[VirusTotal API] Endpoint error:", err);
    return NextResponse.json({ error: "Failed to scan indicator" }, { status: 500 });
  }
}
