// lib/scheduler.ts - Node-cron hourly scheduler (for standalone server use)
// This is used when running outside of Next.js serverless environment

import cron from "node-cron";

let isRunning = false;

export function startScheduler() {
  const cronExpression = process.env.INGEST_CRON || "0 * * * *"; // Every hour
  
  console.log(`[Scheduler] Starting with cron: ${cronExpression}`);
  
  cron.schedule(cronExpression, async () => {
    if (isRunning) {
      console.log("[Scheduler] Previous run still in progress, skipping");
      return;
    }
    
    isRunning = true;
    console.log(`[Scheduler] Starting hourly ingest at ${new Date().toISOString()}`);
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const secret = process.env.INGEST_SECRET || "";
      
      const response = await fetch(`${baseUrl}/api/scheduler/run`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${secret}`,
          "Content-Type": "application/json",
        },
      });
      
      const data = await response.json();
      console.log("[Scheduler] Ingest complete:", data.summary);
    } catch (err) {
      console.error("[Scheduler] Error:", err);
    } finally {
      isRunning = false;
    }
  });
  
  console.log("[Scheduler] Hourly ingest scheduler active");
}
