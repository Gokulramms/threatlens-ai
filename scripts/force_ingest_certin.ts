import { config } from "dotenv";
config();
import { ingestCertInAdvisories } from "../lib/ingest/certin";
import { prisma } from "../lib/db";

async function main() {
  console.log("Starting manual CERT-In ingestion...");
  try {
    // For test run, let's pull 2026 and 2025 advisories
    const result = await ingestCertInAdvisories([2026, 2025]);
    console.log("Manual CERT-In ingestion completed successfully:", result);
  } catch (error) {
    console.error("Manual CERT-In ingestion failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
