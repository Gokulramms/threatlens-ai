import { config } from "dotenv";
config(); // Load environment variables from .env

import { sendAdvisoryEmail } from "../lib/mail";

async function testEmail() {
  console.log("📨 Triggering test threat advisory email notification to gokulramms@gmail.com...");
  
  const mockAdvisory = {
    advisoryId: "CIAD-2026-0032",
    title: "Critical Vulnerabilities in OpenSSL & Secure Authentication Protocols",
    severity: "CRITICAL",
    publishedDate: new Date(),
    link: "https://www.cert-in.org.in/",
    mitreTechniques: JSON.stringify(["T1190", "T1059", "T1078"])
  };

  const success = await sendAdvisoryEmail(mockAdvisory);

  if (success) {
    console.log("🎉 Test email notification succeeded! Check the inbox.");
  } else {
    console.log("❌ Test email notification failed. Inspect logs above.");
  }
}

testEmail().catch(console.error);
