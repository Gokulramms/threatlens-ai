import { config } from "dotenv";
config(); // Load environment variables

import { prisma } from "../lib/db";

async function main() {
  console.log("🛠️ Mocking unread status: keeping the top 2 newest advisories as unseen (isNew: true)...");

  // Step 1: Set all advisories to isNew = false
  await prisma.certInAdvisory.updateMany({
    data: {
      isNew: false,
    },
  });
  console.log("   ✅ Marked all CERT-In advisories as read.");

  // Step 2: Fetch the top 2 newest advisories
  const topAdvisories = await prisma.certInAdvisory.findMany({
    orderBy: [
      { publishedDate: "desc" },
      { advisoryId: "desc" }
    ],
    take: 2,
  });

  if (topAdvisories.length === 0) {
    console.log("   ⚠️ No advisories found in database. Run ingestion first.");
    return;
  }

  console.log(`   📊 Found top advisories:`);
  for (const adv of topAdvisories) {
    console.log(`     - [${adv.advisoryId}] Published: ${new Date(adv.publishedDate).toLocaleDateString()} - ${adv.title}`);
  }

  // Step 3: Set them as isNew = true
  const ids = topAdvisories.map(a => a.id);
  await prisma.certInAdvisory.updateMany({
    where: {
      id: { in: ids },
    },
    data: {
      isNew: true,
      emailSent: false,
    },
  });

  console.log("   ✅ Successfully marked the top 2 newest advisories as unseen!");
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error("❌ Error running script:", e);
  await prisma.$disconnect();
  process.exit(1);
});
