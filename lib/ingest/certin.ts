import axios from "axios";
import * as cheerio from "cheerio";
import { prisma } from "../db";
import { mapToMitreTechniques } from "../ai/ollama";
import { sendAdvisoryEmail } from "../mail";

export interface CertInAdvisoryData {
  advisoryId: string;
  title: string;
  severity: string;
  publishedDate: Date;
  year: number;
  link: string;
}

export async function ingestCertInAdvisories(years = [2026, 2025, 2024]): Promise<{ totalFound: number; totalNew: number }> {
  let totalFound = 0;
  let totalNew = 0;

  console.log(`[CERT-In Ingest] Starting ingestion for years: ${years.join(", ")}`);

  for (const year of years) {
    try {
      const url = `https://www.cert-in.org.in/s2cMainServlet?pageid=PUBADVLIST02&year=${year}`;
      console.log(`[CERT-In Ingest] Fetching page for year ${year}: ${url}`);

      const response = await axios.get(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        },
        timeout: 20000
      });

      if (response.status !== 200) {
        console.error(`[CERT-In Ingest] Received status ${response.status} for year ${year}`);
        continue;
      }

      const $ = cheerio.load(response.data);
      const contentTable = $("table.content");
      if (contentTable.length === 0) {
        console.warn(`[CERT-In Ingest] Content table not found for year ${year}`);
        continue;
      }

      const trs = contentTable.find("tr");
      console.log(`[CERT-In Ingest] Found ${trs.length} table rows for year ${year}`);

      for (let i = 0; i < trs.length; i++) {
        const tr = trs.eq(i);
        const link = tr.find("a");
        const href = link.attr("href");

        if (href && href.includes("VLCODE=")) {
          const advisoryIdText = link.text().trim();
          const advisoryId = advisoryIdText.replace("CERT-In Advisory ", "").trim();

          // Date row is typically the next row
          const dateRow = trs.eq(i + 1);
          const dateTextRaw = dateRow.text().trim();
          const dateText = dateTextRaw.replace(/[()]/g, "").replace(/\s+/g, " ").trim();
          
          let publishedDate = new Date(dateText);
          if (isNaN(publishedDate.getTime())) {
            // Fallback: If parsing fails, use current date or extract year/month
            publishedDate = new Date(`${year}-01-01`);
          }

          // Title row is typically the row after the date row
          const titleRow = trs.eq(i + 2);
          const title = titleRow.text().trim().replace(/\s+/g, " ");

          if (!advisoryId || !title) {
            continue;
          }

          totalFound++;

          // Check if this advisory already exists in database
          const existing = await prisma.certInAdvisory.findUnique({
            where: { advisoryId }
          });

          if (!existing) {
            const absoluteLink = href.startsWith("http") 
              ? href 
              : `https://www.cert-in.org.in${href.startsWith("/") ? "" : "/"}${href}`;

            // Fetch detail page to extract severity rating
            let severity = "UNKNOWN";
            try {
              console.log(`[CERT-In Ingest] Fetching detail page for new advisory: ${advisoryId}`);
              const detailRes = await axios.get(absoluteLink, {
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                },
                timeout: 10000
              });

              if (detailRes.status === 200) {
                const $detail = cheerio.load(detailRes.data);
                const bodyText = $detail("body").text().replace(/\s+/g, " ");
                const match = bodyText.match(/Severity Rating:\s*([A-Za-z]+)/i);
                if (match && match[1]) {
                  severity = match[1].trim().toUpperCase();
                } else if (bodyText.toLowerCase().includes("severity rating: high") || bodyText.toLowerCase().includes("severity: high")) {
                  severity = "HIGH";
                } else if (bodyText.toLowerCase().includes("severity rating: medium") || bodyText.toLowerCase().includes("severity: medium")) {
                  severity = "MEDIUM";
                } else if (bodyText.toLowerCase().includes("severity rating: low") || bodyText.toLowerCase().includes("severity: low")) {
                  severity = "LOW";
                } else if (bodyText.toLowerCase().includes("severity rating: critical") || bodyText.toLowerCase().includes("severity: critical")) {
                  severity = "CRITICAL";
                }
              }
            } catch (detailErr: any) {
              console.error(`[CERT-In Ingest] Error fetching detail page for ${advisoryId}: ${detailErr.message}`);
            }

            // Clean up severity string to match standard levels (HIGH, MEDIUM, LOW, CRITICAL, etc.)
            if (severity === "HIGH") severity = "HIGH";
            else if (severity === "MEDIUM") severity = "MEDIUM";
            else if (severity === "LOW") severity = "LOW";
            else if (severity === "CRITICAL") severity = "CRITICAL";
            else severity = "MEDIUM"; // default to medium if unknown

            // Map to MITRE techniques using Ollama
            let mitreTechniques: string[] = [];
            try {
              console.log(`[CERT-In Ingest] AI mapping MITRE techniques for: ${title}`);
              mitreTechniques = await mapToMitreTechniques(title);
              console.log(`[CERT-In Ingest] Mapped techniques:`, mitreTechniques);
            } catch (aiErr) {
              console.error(`[CERT-In Ingest] AI mapping failed:`, aiErr);
            }

            const created = await prisma.certInAdvisory.create({
              data: {
                advisoryId,
                title,
                severity,
                publishedDate,
                year,
                link: absoluteLink,
                isNew: true, // mark as new for notifications
                mitreTechniques: JSON.stringify(mitreTechniques)
              }
            });

            // Send real-time email notification
            await sendAdvisoryEmail({
              advisoryId: created.advisoryId,
              title: created.title,
              severity: created.severity,
              publishedDate: created.publishedDate,
              link: created.link,
              mitreTechniques: created.mitreTechniques
            }).then(async (success) => {
              if (success) {
                await prisma.certInAdvisory.update({
                  where: { id: created.id },
                  data: { emailSent: true }
                });
              }
            }).catch(e => console.error(`[CERT-In Ingest] Failed to send email alert:`, e));

            totalNew++;
            // Small throttle to avoid hitting the government site too fast
            await new Promise((r) => setTimeout(r, 800));
          }

          // Advance the index past the processed rows to row 4 of this group
          i += 3;
        }
      }
    } catch (err: any) {
      console.error(`[CERT-In Ingest] Error processing year ${year}:`, err.message);
    }
  }

  console.log(`[CERT-In Ingest] Completed. Found: ${totalFound}, New: ${totalNew}`);
  return { totalFound, totalNew };
}
