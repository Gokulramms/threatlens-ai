import { runIngestPipeline } from "../lib/ingest/pipeline";

async function main() {
  console.log("🚀 Starting forced ingestion with Gemini 2.5 Flash...");
  try {
    const results = await runIngestPipeline(3);
    console.log("✅ Ingestion complete!");
    console.log(JSON.stringify(results, null, 2));
  } catch (err) {
    console.error("❌ Ingestion failed:", err);
  }
}

main();
