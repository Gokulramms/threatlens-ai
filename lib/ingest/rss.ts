// lib/ingest/rss.ts - RSS feed parser

import Parser from "rss-parser";
import { FeedSource } from "./sources";

export interface ParsedArticle {
  title: string;
  url: string;
  source: string;
  sourceLogo: string;
  author?: string;
  content?: string;
  summary?: string;
  publishedAt: Date;
}

const parser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "ThreatLens-AI/1.0 (Cybersecurity Intelligence Platform)",
    "Accept": "application/rss+xml, application/xml, text/xml, */*",
  },
  customFields: {
    item: [
      ["content:encoded", "contentEncoded"],
      ["description", "description"],
      ["dc:creator", "creator"],
      ["media:content", "mediaContent"],
    ],
  },
});

export async function parseRSSFeed(source: FeedSource): Promise<ParsedArticle[]> {
  try {
    const feed = await parser.parseURL(source.url);
    const articles: ParsedArticle[] = [];

    for (const item of feed.items?.slice(0, 20) || []) {
      if (!item.link || !item.title) continue;

      // Clean HTML from content
      const rawContent = (item as Record<string, unknown>).contentEncoded as string ||
        item.content || item.summary || item.description || "";
      const cleanContent = stripHtml(rawContent);

      articles.push({
        title: item.title.trim(),
        url: item.link,
        source: source.name,
        sourceLogo: source.logo,
        author: (item as Record<string, unknown>).creator as string || item.author || undefined,
        content: cleanContent,
        summary: item.contentSnippet?.slice(0, 500) || cleanContent.slice(0, 500),
        publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      });
    }

    return articles;
  } catch (error) {
    console.error(`[RSS] Failed to parse ${source.name}: ${error}`);
    return [];
  }
}

function stripHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
