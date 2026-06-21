import { config } from "dotenv";
config(); // Load .env file

import { prisma } from "../lib/db";
import { scanIOC } from "../lib/virustotal";
import { mapToMitreTechniques } from "../lib/ai/ollama";

async function main() {
  console.log("🚀 Starting SOC Data Backfill & Enrichment script...");

  // 1. Backfill VirusTotal scans for IOCs
  console.log("\n🔍 Fetching unscanned IOCs from database...");
  const unscannedIocs = await prisma.iOC.findMany({
    where: {
      vtLastScan: null,
    },
  });

  console.log(`📊 Found ${unscannedIocs.length} IOCs pending VirusTotal scan.`);

  let iocSuccess = 0;
  for (let i = 0; i < unscannedIocs.length; i++) {
    const ioc = unscannedIocs[i];
    console.log(`[${i + 1}/${unscannedIocs.length}] Scanning [${ioc.type}] ${ioc.value}...`);
    try {
      const vtResult = await scanIOC(ioc.value, ioc.type);
      if (vtResult.success) {
        const vtTotal = vtResult.stats.malicious + vtResult.stats.suspicious + vtResult.stats.harmless + vtResult.stats.undetected;
        await prisma.iOC.update({
          where: { id: ioc.id },
          data: {
            vtMalicious: vtResult.stats.malicious,
            vtTotal: vtTotal,
            vtLastScan: new Date(),
          },
        });
        iocSuccess++;
        console.log(`   ✅ Success! VT score: ${vtResult.stats.malicious}/${vtTotal}`);
      } else {
        console.error(`   ❌ Failed scan: VT success returned false`);
      }
    } catch (err: any) {
      console.error(`   ❌ Error scanning ${ioc.value}:`, err.message);
    }
    // Minor sleep to prevent rate-limiting
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  // 2. Backfill AI MITRE mappings for CERT-In advisories
  console.log("\n🤖 Fetching unmapped CERT-In advisories from database...");
  const unmappedAdvisories = await prisma.certInAdvisory.findMany({
    where: {
      OR: [
        { mitreTechniques: null },
        { mitreTechniques: "[]" }
      ]
    },
  });

  console.log(`📊 Found ${unmappedAdvisories.length} CERT-In advisories pending AI mapping.`);

  let advSuccess = 0;
  for (let i = 0; i < unmappedAdvisories.length; i++) {
    const adv = unmappedAdvisories[i];
    console.log(`[${i + 1}/${unmappedAdvisories.length}] Mapping MITRE techniques for: "${adv.title}"...`);
    try {
      const techniques = await mapToMitreTechniques(adv.title);
      await prisma.certInAdvisory.update({
        where: { id: adv.id },
        data: {
          mitreTechniques: JSON.stringify(techniques),
        },
      });
      advSuccess++;
      console.log(`   ✅ Success! Mapped: ${JSON.stringify(techniques)}`);
    } catch (err: any) {
      console.error(`   ❌ Error mapping ${adv.advisoryId}:`, err.message);
    }
    // Sleep to throttle local Ollama calls
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  console.log("\n==================================================");
  console.log("🎉 Backfill process finished!");
  console.log(`🛡️  VirusTotal IOC Scans Updated: ${iocSuccess}/${unscannedIocs.length}`);
  console.log(`🎯 CERT-In MITRE Mappings Updated: ${advSuccess}/${unmappedAdvisories.length}`);
  console.log("==================================================");

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error("❌ Fatal error in backfill script:", e);
  await prisma.$disconnect();
  process.exit(1);
});
