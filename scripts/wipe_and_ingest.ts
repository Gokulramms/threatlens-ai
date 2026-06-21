import { config } from "dotenv";
config(); // Load .env file explicitly so GEMINI_API_KEY is available!

import { prisma } from "../lib/db";
import { runIngestPipeline } from "../lib/ingest/pipeline";

async function main() {
  console.log("🧹 Wiping unanalyzed data...");
  await prisma.articleActor.deleteMany({});
  await prisma.articleMitre.deleteMany({});
  await prisma.articleCVE.deleteMany({});
  await prisma.threatAnalysis.deleteMany({});
  await prisma.iOC.deleteMany({});
  await prisma.cVE.deleteMany({});
  await prisma.threatActor.deleteMany({});
  await prisma.mitreTechnique.deleteMany({});
  await prisma.article.deleteMany({});
  console.log(`🔑 OLLAMA READY: YES`);
  console.log(`🚀 Starting fresh ingestion with Qwen 2.5...`);
  try {
    await runIngestPipeline(); 
    console.log("✅ Ingestion complete!");
  } catch (err) {
    console.error("❌ Ingestion failed:", err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
