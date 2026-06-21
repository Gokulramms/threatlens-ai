// app/api/chat/route.ts - RAG-powered chatbot

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { answerThreatQuery } from "@/lib/ai/ollama";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  try {
    const { message, sessionId } = await req.json();
    
    if (!message || message.trim().length === 0) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const sid = sessionId || uuidv4();

    // Basic Keyword extraction
    const stopWords = new Set(["show", "me", "what", "are", "the", "last", "recent", "articles", "about", "this", "that", "how", "why", "who", "when", "where", "can", "you", "tell", "explain", "find", "search", "give", "list", "days", "security", "threat"]);
    const keywords = message
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .split(/\s+/)
      .filter((word: string) => word.length > 2 && !stopWords.has(word));

    // RAG: Search for relevant articles by keywords
    let relevantArticles = [];

    if (keywords.length > 0) {
      relevantArticles = await prisma.article.findMany({
        where: {
          OR: keywords.flatMap((kw: string) => [
            { title: { contains: kw } },
            { summary: { contains: kw } },
            { category: { contains: kw } },
            { tags: { contains: kw } },
          ]),
        },
        include: {
          analysis: {
            select: {
              executiveSummary: true,
              technicalSummary: true,
              threatActors: true,
              malwareFamilies: true,
            },
          },
        },
        orderBy: { publishedAt: "desc" },
        take: 15,
      });
    }

    // Fallback: If no keywords matched or no keywords extracted, just grab the most recent articles
    if (relevantArticles.length === 0) {
      relevantArticles = await prisma.article.findMany({
        include: {
          analysis: {
            select: {
              executiveSummary: true,
              technicalSummary: true,
              threatActors: true,
              malwareFamilies: true,
            },
          },
        },
        orderBy: { publishedAt: "desc" },
        take: 10,
      });
    }

    // Build context string
    const context = relevantArticles
      .map((a) => {
        const analysis = a.analysis;
        return `
Article: ${a.title}
Source: ${a.source}
Date: ${a.publishedAt.toISOString().split("T")[0]}
Severity: ${a.severity}
Category: ${a.category}
Summary: ${analysis?.executiveSummary || a.summary || "N/A"}
Technical: ${analysis?.technicalSummary || "N/A"}
Actors: ${analysis?.threatActors || "[]"}
        `.trim();
      })
      .join("\n\n---\n\n");

    // Also search CVEs if relevant
    const cveContext = message.toLowerCase().includes("cve") || message.toLowerCase().includes("vulnerab")
      ? await getCVEContext(message)
      : "";

    const fullContext = [context, cveContext].filter(Boolean).join("\n\n---\n\n");

    // Get AI response
    const { answer, followUpQuestions } = await answerThreatQuery(
      message,
      fullContext || "No relevant threat intelligence data found in the database."
    );

    // Save messages
    await prisma.chatMessage.createMany({
      data: [
        { sessionId: sid, role: "user", content: message },
        {
          sessionId: sid,
          role: "assistant",
          content: answer,
          context: JSON.stringify(relevantArticles.map((a) => a.id)),
        },
      ],
    });

    return NextResponse.json({
      answer,
      sessionId: sid,
      sources: relevantArticles.slice(0, 5).map((a) => ({
        id: a.id,
        title: a.title,
        source: a.source,
        severity: a.severity,
        publishedAt: a.publishedAt,
      })),
      followUpQuestions,
    });
  } catch (err) {
    console.error("[Chat] Error:", err);
    
    // If AI fails, return graceful error
    if (String(err).includes("Ollama")) {
      return NextResponse.json({
        answer: "⚠️ Ollama is not running. Please start Ollama locally to enable the AI assistant.",
        sessionId: "error",
        sources: [],
        followUpQuestions: [],
      });
    }
    
    return NextResponse.json({ error: `Chat failed: ${err}` }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId");
  
  if (!sessionId) {
    return NextResponse.json({ messages: [] });
  }

  const messages = await prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ messages });
}

async function getCVEContext(query: string): Promise<string> {
  const cves = await prisma.cVE.findMany({
    where: {
      OR: [
        { cveId: { contains: query.match(/CVE-\d{4}-\d+/i)?.[0] || "" } },
        { description: { contains: query } },
      ],
    },
    take: 5,
    orderBy: [{ isKev: "desc" }, { cvssScore: "desc" }],
  });

  if (cves.length === 0) return "";

  return "Relevant CVEs:\n" + cves.map((c) => 
    `${c.cveId} (CVSS: ${c.cvssScore || "N/A"}, Severity: ${c.severity}, Exploited: ${c.isExploited}, KEV: ${c.isKev}): ${c.description.slice(0, 200)}`
  ).join("\n");
}
