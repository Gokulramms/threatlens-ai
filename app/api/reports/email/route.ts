// app/api/reports/email/route.ts - Endpoint to email executive report

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendReportEmail, ReportEmailData } from "@/lib/mail";

export async function POST(req: NextRequest) {
  try {
    const { reportId } = await req.json();
    if (!reportId) {
      return NextResponse.json({ error: "Missing reportId parameter" }, { status: 400 });
    }

    const report = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    let reportContent: ReportEmailData;
    try {
      reportContent = JSON.parse(report.content);
    } catch (e) {
      return NextResponse.json({ error: "Failed to parse report content" }, { status: 500 });
    }

    // Add title explicitly from the DB record if missing
    if (!reportContent.title) {
      reportContent.title = report.title;
    }

    const success = await sendReportEmail(reportContent);
    if (!success) {
      return NextResponse.json({ error: "Failed to dispatch email" }, { status: 500 });
    }

    return NextResponse.json({ message: "Email sent successfully" });
  } catch (err) {
    console.error("[Email Report API] Error sending report email:", err);
    return NextResponse.json({ error: `Failed to email report: ${err}` }, { status: 500 });
  }
}
