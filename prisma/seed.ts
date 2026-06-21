// prisma/seed.ts - Database seeder with sample data

import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = `file:${path.join(process.cwd(), "dev.db")}`;
const adapter = new PrismaLibSql({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding ThreatLens AI database...");

  // Create admin user
  const passwordHash = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@threatlens.ai" },
    update: {},
    create: {
      email: "admin@threatlens.ai",
      passwordHash,
      name: "Admin Analyst",
      role: "ADMIN",
    },
  });
  console.log("✓ Created admin user:", admin.email);

  // Create analyst user
  const analystHash = await bcrypt.hash("analyst123", 12);
  await prisma.user.upsert({
    where: { email: "analyst@threatlens.ai" },
    update: {},
    create: {
      email: "analyst@threatlens.ai",
      passwordHash: analystHash,
      name: "SOC Analyst",
      role: "ANALYST",
    },
  });
  console.log("✓ Created analyst user");

  // Seed known threat actors
  const actors = [
    { name: "LockBit", type: "Criminal", origin: "RU", motivation: "Financial", isActive: true, description: "Prolific ransomware-as-a-service operation known for double extortion." },
    { name: "Lazarus Group", type: "APT", origin: "KP", motivation: "Espionage", isActive: true, description: "North Korean state-sponsored APT targeting financial institutions and cryptocurrency exchanges." },
    { name: "APT29", type: "APT", origin: "RU", motivation: "Espionage", isActive: true, description: "Russian SVR-linked group known for SolarWinds supply chain attack." },
    { name: "Scattered Spider", type: "Criminal", origin: "US/UK", motivation: "Financial", isActive: true, description: "Social engineering-focused cybercriminal group targeting telecom and hospitality sectors." },
    { name: "Volt Typhoon", type: "APT", origin: "CN", motivation: "Espionage", isActive: true, description: "Chinese state-sponsored group targeting critical infrastructure in the US." },
    { name: "BlackCat (ALPHV)", type: "Criminal", origin: "Unknown", motivation: "Financial", isActive: false, description: "Sophisticated ransomware group that targeted healthcare and critical infrastructure." },
    { name: "Cl0p", type: "Criminal", origin: "UA", motivation: "Financial", isActive: true, description: "Ransomware group known for exploiting zero-day vulnerabilities in mass attacks." },
    { name: "APT41", type: "APT", origin: "CN", motivation: "Espionage", isActive: true, description: "Chinese state-sponsored APT conducting both espionage and financially motivated attacks." },
  ];

  for (const actor of actors) {
    await prisma.threatActor.upsert({
      where: { name: actor.name },
      update: {},
      create: { ...actor, lastSeen: new Date() },
    });
  }
  console.log(`✓ Created ${actors.length} threat actors`);

  // Seed MITRE techniques
  const techniques = [
    { techniqueId: "T1566", name: "Phishing", tactic: "Initial Access", description: "Adversaries send phishing messages to gain access." },
    { techniqueId: "T1566.001", name: "Spearphishing Attachment", tactic: "Initial Access", isSubTechnique: true, parentId: "T1566", description: "Adversaries send spearphishing emails with malicious attachments." },
    { techniqueId: "T1059", name: "Command and Scripting Interpreter", tactic: "Execution", description: "Adversaries abuse command and script interpreters to execute commands." },
    { techniqueId: "T1059.001", name: "PowerShell", tactic: "Execution", isSubTechnique: true, parentId: "T1059", description: "Adversaries abuse PowerShell to execute commands." },
    { techniqueId: "T1078", name: "Valid Accounts", tactic: "Defense Evasion", description: "Adversaries use legitimate credentials to gain access." },
    { techniqueId: "T1190", name: "Exploit Public-Facing Application", tactic: "Initial Access", description: "Adversaries exploit vulnerabilities in internet-facing applications." },
    { techniqueId: "T1486", name: "Data Encrypted for Impact", tactic: "Impact", description: "Adversaries encrypt data to interrupt availability (ransomware)." },
    { techniqueId: "T1133", name: "External Remote Services", tactic: "Persistence", description: "Adversaries use external remote services such as VPN." },
    { techniqueId: "T1021", name: "Remote Services", tactic: "Lateral Movement", description: "Adversaries use valid accounts to remotely log into services." },
    { techniqueId: "T1027", name: "Obfuscated Files or Information", tactic: "Defense Evasion", description: "Adversaries make payloads difficult to discover or analyze." },
    { techniqueId: "T1055", name: "Process Injection", tactic: "Defense Evasion", description: "Adversaries inject code into processes to evade defenses." },
    { techniqueId: "T1110", name: "Brute Force", tactic: "Credential Access", description: "Adversaries use brute force techniques to gain access." },
    { techniqueId: "T1003", name: "OS Credential Dumping", tactic: "Credential Access", description: "Adversaries dump credentials to obtain account login information." },
    { techniqueId: "T1082", name: "System Information Discovery", tactic: "Discovery", description: "Adversaries gather system information for further exploitation." },
    { techniqueId: "T1005", name: "Data from Local System", tactic: "Collection", description: "Adversaries search local system sources for files of interest." },
    { techniqueId: "T1071", name: "Application Layer Protocol", tactic: "Command and Control", description: "Adversaries use application layer protocols for C2 communication." },
    { techniqueId: "T1041", name: "Exfiltration Over C2 Channel", tactic: "Exfiltration", description: "Adversaries exfiltrate data over the same C2 channel." },
  ];

  for (const tech of techniques) {
    await prisma.mitreTechnique.upsert({
      where: { techniqueId: tech.techniqueId },
      update: {},
      create: { ...tech, isSubTechnique: tech.isSubTechnique || false },
    });
  }
  console.log(`✓ Created ${techniques.length} MITRE techniques`);

  // Seed sample articles with full analysis
  const sampleArticles = [
    {
      title: "LockBit 3.0 Resurfaces with New Encryptor Targeting Healthcare Sector",
      url: "https://example.com/lockbit-resurgence-2024",
      source: "The Hacker News",
      sourceLogo: "🔴",
      severity: "CRITICAL",
      category: "Ransomware",
      publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      isAnalyzed: true,
      summary: "LockBit ransomware group has released a new version of their encryptor targeting healthcare organizations globally.",
      tags: JSON.stringify(["ransomware", "lockbit", "healthcare", "critical"]),
    },
    {
      title: "Critical Zero-Day in Microsoft Exchange Server Actively Exploited",
      url: "https://example.com/exchange-zeroday-2024",
      source: "Microsoft Security",
      sourceLogo: "🪟",
      severity: "CRITICAL",
      category: "Zero-Day",
      publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      isAnalyzed: true,
      summary: "A critical zero-day vulnerability in Microsoft Exchange Server is being actively exploited in the wild.",
      tags: JSON.stringify(["zero-day", "microsoft", "exchange", "critical"]),
    },
    {
      title: "Phishing Campaign Targets Fortune 500 Companies via Fake DocuSign Emails",
      url: "https://example.com/docusign-phishing-2024",
      source: "Cisco Talos",
      sourceLogo: "🔷",
      severity: "HIGH",
      category: "Phishing",
      publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
      isAnalyzed: true,
      summary: "A sophisticated phishing campaign is impersonating DocuSign to steal credentials from Fortune 500 employees.",
      tags: JSON.stringify(["phishing", "docusign", "credential-theft"]),
    },
    {
      title: "Volt Typhoon Expands Operations to European Critical Infrastructure",
      url: "https://example.com/volt-typhoon-europe-2024",
      source: "CrowdStrike",
      sourceLogo: "🦅",
      severity: "HIGH",
      category: "APT",
      publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      isAnalyzed: true,
      summary: "Chinese state-sponsored threat actor Volt Typhoon has extended its targeting to European critical infrastructure.",
      tags: JSON.stringify(["apt", "china", "critical-infrastructure", "volt-typhoon"]),
    },
    {
      title: "New Data Breach Exposes 50 Million Records from Healthcare Provider",
      url: "https://example.com/healthcare-breach-2024",
      source: "Krebs on Security",
      sourceLogo: "🔐",
      severity: "HIGH",
      category: "Data Breach",
      publishedAt: new Date(Date.now() - 18 * 60 * 60 * 1000),
      isAnalyzed: true,
      summary: "A major healthcare provider suffered a data breach exposing personal health information of 50 million patients.",
      tags: JSON.stringify(["data-breach", "healthcare", "pii"]),
    },
    {
      title: "CISA Issues Emergency Directive on Ivanti VPN Vulnerabilities",
      url: "https://example.com/cisa-ivanti-directive-2024",
      source: "CISA",
      sourceLogo: "🇺🇸",
      severity: "CRITICAL",
      category: "Vulnerability",
      publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      isAnalyzed: true,
      summary: "CISA has issued an emergency directive requiring federal agencies to immediately patch critical Ivanti VPN vulnerabilities.",
      tags: JSON.stringify(["cisa", "ivanti", "vpn", "patch"]),
    },
    {
      title: "Supply Chain Attack Compromises Popular NPM Package with 1M Weekly Downloads",
      url: "https://example.com/npm-supply-chain-2024",
      source: "BleepingComputer",
      sourceLogo: "💻",
      severity: "HIGH",
      category: "Supply Chain",
      publishedAt: new Date(Date.now() - 36 * 60 * 60 * 1000),
      isAnalyzed: true,
      summary: "A popular NPM package was compromised in a supply chain attack, injecting malicious code into downstream applications.",
      tags: JSON.stringify(["supply-chain", "npm", "open-source"]),
    },
    {
      title: "Scattered Spider Group Arrested: FBI Operation Takes Down Ransomware Gang",
      url: "https://example.com/scattered-spider-arrested-2024",
      source: "Dark Reading",
      sourceLogo: "🌑",
      severity: "MEDIUM",
      category: "Ransomware",
      publishedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      isAnalyzed: false,
      summary: "FBI and international law enforcement arrested multiple members of the Scattered Spider ransomware group.",
      tags: JSON.stringify(["law-enforcement", "scattered-spider", "arrest"]),
    },
  ];

  const createdArticles = [];
  for (const article of sampleArticles) {
    const created = await prisma.article.upsert({
      where: { url: article.url },
      update: {},
      create: article,
    });
    createdArticles.push(created);
  }
  console.log(`✓ Created ${sampleArticles.length} sample articles`);

  // Add analysis to analyzed articles
  const analyses = [
    {
      articleId: createdArticles[0].id,
      executiveSummary: "LockBit 3.0 ransomware group has released an updated encryptor specifically targeting healthcare organizations. The new variant includes enhanced evasion capabilities and faster encryption speeds.",
      technicalSummary: "The new LockBit 3.0 variant uses ChaCha20 encryption with RSA-4096 key exchange. It exploits CVE-2023-44487 for initial access via vulnerable healthcare portals.",
      riskAssessment: "Critical risk for healthcare organizations. Patient data and medical systems could be held hostage, risking patient safety and regulatory compliance.",
      recommendedActions: JSON.stringify(["Immediately patch all internet-facing applications", "Implement network segmentation for healthcare systems", "Ensure offline backups are available and tested", "Enable EDR on all endpoints", "Brief staff on phishing awareness"]),
      threatActors: JSON.stringify(["LockBit"]),
      malwareFamilies: JSON.stringify(["LockBit 3.0", "LockBit Black"]),
      confidenceScore: 0.95,
    },
    {
      articleId: createdArticles[1].id,
      executiveSummary: "A critical zero-day vulnerability in Microsoft Exchange Server is being actively exploited in the wild. All organizations running on-premises Exchange should apply the emergency patch immediately.",
      technicalSummary: "The vulnerability (CVE-2024-21413) allows remote code execution via a specially crafted email. Attackers can exploit this without authentication by sending a malformed email to the target.",
      riskAssessment: "Critical risk. This vulnerability affects all versions of Exchange Server 2016 and 2019. Successful exploitation allows full system compromise.",
      recommendedActions: JSON.stringify(["Apply Microsoft emergency patch immediately", "Enable Extended Protection for Authentication", "Monitor Exchange IIS logs for exploitation indicators", "Consider moving to Exchange Online if on-premises patching is delayed"]),
      threatActors: JSON.stringify(["APT29", "Multiple Threat Actors"]),
      malwareFamilies: JSON.stringify(["Webshells"]),
      confidenceScore: 0.92,
    },
  ];

  for (const analysis of analyses) {
    await prisma.threatAnalysis.upsert({
      where: { articleId: analysis.articleId },
      update: {},
      create: analysis,
    });
  }
  console.log("✓ Created threat analyses");

  // Add sample CVEs
  const cves = [
    { cveId: "CVE-2024-21413", description: "Microsoft Outlook Remote Code Execution Vulnerability", cvssScore: 9.8, severity: "CRITICAL", isExploited: true, isKev: true, patchAvailable: true, affectedProducts: JSON.stringify(["Microsoft Outlook 2016", "Microsoft Outlook 2019", "Microsoft 365"]) },
    { cveId: "CVE-2024-3400", description: "PAN-OS OS Command Injection Vulnerability in GlobalProtect", cvssScore: 10.0, severity: "CRITICAL", isExploited: true, isKev: true, patchAvailable: true, affectedProducts: JSON.stringify(["PAN-OS 10.2", "PAN-OS 11.0", "PAN-OS 11.1"]) },
    { cveId: "CVE-2023-44487", description: "HTTP/2 Rapid Reset Attack causing DDoS", cvssScore: 7.5, severity: "HIGH", isExploited: true, isKev: false, patchAvailable: true, affectedProducts: JSON.stringify(["Apache HTTP Server", "nginx", "Node.js", "Python"]) },
    { cveId: "CVE-2024-1709", description: "ConnectWise ScreenConnect Authentication Bypass Vulnerability", cvssScore: 10.0, severity: "CRITICAL", isExploited: true, isKev: true, patchAvailable: true, affectedProducts: JSON.stringify(["ConnectWise ScreenConnect 23.9.7"]) },
    { cveId: "CVE-2024-27198", description: "JetBrains TeamCity Authentication Bypass", cvssScore: 9.8, severity: "CRITICAL", isExploited: true, isKev: false, patchAvailable: true, affectedProducts: JSON.stringify(["JetBrains TeamCity before 2023.11.4"]) },
    { cveId: "CVE-2024-20353", description: "Cisco ASA and FTD Software Denial of Service Vulnerability", cvssScore: 8.6, severity: "HIGH", isExploited: false, isKev: false, patchAvailable: true, affectedProducts: JSON.stringify(["Cisco ASA", "Cisco FTD"]) },
    { cveId: "CVE-2023-22527", description: "Confluence Data Center and Server Template Injection Vulnerability", cvssScore: 10.0, severity: "CRITICAL", isExploited: true, isKev: true, patchAvailable: true, affectedProducts: JSON.stringify(["Confluence Data Center", "Confluence Server"]) },
    { cveId: "CVE-2024-30078", description: "Windows Wi-Fi Driver Remote Code Execution Vulnerability", cvssScore: 8.8, severity: "HIGH", isExploited: false, isKev: false, patchAvailable: true, affectedProducts: JSON.stringify(["Windows 10", "Windows 11", "Windows Server 2019", "Windows Server 2022"]) },
  ];

  for (const cve of cves) {
    await prisma.cVE.upsert({
      where: { cveId: cve.cveId },
      update: {},
      create: cve,
    });
  }
  console.log(`✓ Created ${cves.length} CVEs`);

  // Link articles to actors and techniques
  const lockbitActor = await prisma.threatActor.findUnique({ where: { name: "LockBit" } });
  const apt29Actor = await prisma.threatActor.findUnique({ where: { name: "APT29" } });
  const voltActor = await prisma.threatActor.findUnique({ where: { name: "Volt Typhoon" } });
  const spiderActor = await prisma.threatActor.findUnique({ where: { name: "Scattered Spider" } });

  const linkings = [
    { articleIdx: 0, actor: lockbitActor },
    { articleIdx: 1, actor: apt29Actor },
    { articleIdx: 3, actor: voltActor },
    { articleIdx: 7, actor: spiderActor },
  ];

  for (const link of linkings) {
    if (link.actor && createdArticles[link.articleIdx]) {
      await prisma.articleActor.upsert({
        where: { articleId_actorId: { articleId: createdArticles[link.articleIdx].id, actorId: link.actor.id } },
        update: {},
        create: { articleId: createdArticles[link.articleIdx].id, actorId: link.actor.id },
      });
    }
  }
  console.log("✓ Linked articles to actors");

  // Link techniques
  const phishingTech = await prisma.mitreTechnique.findUnique({ where: { techniqueId: "T1566" } });
  const ransomwareTech = await prisma.mitreTechnique.findUnique({ where: { techniqueId: "T1486" } });
  const exploitTech = await prisma.mitreTechnique.findUnique({ where: { techniqueId: "T1190" } });

  if (phishingTech && createdArticles[2]) {
    await prisma.articleMitre.upsert({
      where: { articleId_techniqueId: { articleId: createdArticles[2].id, techniqueId: phishingTech.id } },
      update: {},
      create: { articleId: createdArticles[2].id, techniqueId: phishingTech.id },
    }).catch(() => {});
  }
  if (ransomwareTech && createdArticles[0]) {
    await prisma.articleMitre.upsert({
      where: { articleId_techniqueId: { articleId: createdArticles[0].id, techniqueId: ransomwareTech.id } },
      update: {},
      create: { articleId: createdArticles[0].id, techniqueId: ransomwareTech.id },
    }).catch(() => {});
  }
  if (exploitTech && createdArticles[1]) {
    await prisma.articleMitre.upsert({
      where: { articleId_techniqueId: { articleId: createdArticles[1].id, techniqueId: exploitTech.id } },
      update: {},
      create: { articleId: createdArticles[1].id, techniqueId: exploitTech.id },
    }).catch(() => {});
  }
  console.log("✓ Linked techniques to articles");

  // Link CVEs to articles
  const cve1 = await prisma.cVE.findUnique({ where: { cveId: "CVE-2024-21413" } });
  if (cve1 && createdArticles[1]) {
    await prisma.articleCVE.upsert({
      where: { articleId_cveId: { articleId: createdArticles[1].id, cveId: cve1.id } },
      update: {},
      create: { articleId: createdArticles[1].id, cveId: cve1.id },
    }).catch(() => {});
  }
  console.log("✓ Linked CVEs to articles");

  // Add sample IOCs
  const sampleIOCs = [
    { type: "IPv4", value: "185.220.101.45", articleId: createdArticles[0].id, context: "C2 server", count: 3 },
    { type: "IPv4", value: "194.165.16.72", articleId: createdArticles[1].id, context: "Attacker IP", count: 1 },
    { type: "DOMAIN", value: "lockbit3-ransom.onion", articleId: createdArticles[0].id, context: "Ransom payment site", count: 5 },
    { type: "DOMAIN", value: "evil-update-server.com", articleId: createdArticles[6].id, context: "Malicious update server", count: 2 },
    { type: "SHA256", value: "d85f12c6c0f0e8a4f3b2a1e9d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8", articleId: createdArticles[0].id, context: "LockBit encryptor", count: 8 },
    { type: "MD5", value: "a1b2c3d4e5f6789012345678abcdef01", articleId: createdArticles[2].id, context: "Phishing payload", count: 1 },
    { type: "URL", value: "https://evil-docusign-phishing.com/auth/login", articleId: createdArticles[2].id, context: "Phishing URL", count: 4 },
    { type: "EMAIL", value: "noreply@docusign-secure-auth.com", articleId: createdArticles[2].id, context: "Sender address", count: 12 },
  ];

  for (const ioc of sampleIOCs) {
    await prisma.iOC.upsert({
      where: { type_value: { type: ioc.type, value: ioc.value } },
      update: {},
      create: ioc,
    }).catch(() => {});
  }
  console.log(`✓ Created ${sampleIOCs.length} IOCs`);

  console.log("\n🎉 Seed complete! ThreatLens AI is ready.\n");
  console.log("📧 Admin:   admin@threatlens.ai / admin123");
  console.log("📧 Analyst: analyst@threatlens.ai / analyst123");
  console.log("🌐 URL:     http://localhost:3000");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
