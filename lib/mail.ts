import nodemailer from "nodemailer";
import { prisma } from "./db";

export interface AdvisoryEmailData {
  advisoryId: string;
  title: string;
  severity: string;
  publishedDate: Date | string;
  link: string;
  mitreTechniques: string | null;
}

export async function sendAdvisoryEmail(advisory: AdvisoryEmailData): Promise<boolean> {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER || "securedocverify@gmail.com";
  const pass = process.env.SMTP_PASSWORD || "ekpi xbff losj dvnk";
  const recipient = process.env.ALERT_EMAIL_RECIPIENT || "gokulramms@gmail.com";

  console.log(`[Email Alert] Attempting to send threat email for ${advisory.advisoryId} to ${recipient}...`);

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for 587 / other ports
    auth: {
      user,
      pass,
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  let mitreString = "None mapped";
  if (advisory.mitreTechniques) {
    try {
      const parsed = JSON.parse(advisory.mitreTechniques);
      if (Array.isArray(parsed) && parsed.length > 0) {
        mitreString = parsed.join(", ");
      }
    } catch (e) {
      // If parsing fails, use the raw string or fallback
      if (typeof advisory.mitreTechniques === "string" && advisory.mitreTechniques !== "[]") {
        mitreString = advisory.mitreTechniques;
      }
    }
  }

  const severityColor = 
    advisory.severity === "CRITICAL" ? "#DC2626" :
    advisory.severity === "HIGH" ? "#EA580C" :
    advisory.severity === "MEDIUM" ? "#D97706" : "#16A34A";

  const formattedDate = new Date(advisory.publishedDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const mailOptions = {
    from: `"Sigmoid Analytics Enterprise Alerts" <${user}>`,
    to: recipient,
    subject: `[Sigmoid Analytics Alert] NEW CERT-In Advisory: ${advisory.advisoryId} (${advisory.severity})`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>ThreatLens Security Advisory Alert</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #F8F9FA;
            color: #111827;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #FFFFFF;
            border: 1px solid #E5E7EB;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
          }
          .header {
            background-color: #C1121F;
            color: #FFFFFF;
            padding: 24px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 20px;
            font-weight: 800;
            letter-spacing: 0.05em;
          }
          .header p {
            margin: 4px 0 0 0;
            font-size: 11px;
            opacity: 0.8;
            text-transform: uppercase;
          }
          .content {
            padding: 30px;
          }
          .alert-title {
            font-size: 18px;
            font-weight: 700;
            line-height: 1.4;
            color: #111827;
            margin-top: 0;
            margin-bottom: 20px;
            border-left: 4px solid #C1121F;
            padding-left: 12px;
          }
          .metadata-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 25px;
          }
          .metadata-table td {
            padding: 8px 0;
            border-bottom: 1px solid #F3F4F6;
            font-size: 13px;
          }
          .metadata-label {
            font-weight: 600;
            color: #4B5563;
            width: 140px;
          }
          .metadata-value {
            color: #111827;
          }
          .badge-severity {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 700;
            color: #FFFFFF;
          }
          .recommendations {
            background-color: #F9FAFB;
            border: 1px solid #E5E7EB;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 25px;
          }
          .recommendations h3 {
            margin-top: 0;
            font-size: 14px;
            font-weight: 700;
            color: #111827;
          }
          .recommendations ul {
            margin: 0;
            padding-left: 20px;
            font-size: 13px;
            color: #374151;
            line-height: 1.6;
          }
          .recommendations li {
            margin-bottom: 8px;
          }
          .action-btn {
            display: block;
            text-align: center;
            background-color: #C1121F;
            color: #FFFFFF !important;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            margin: 20px 0;
          }
          .footer {
            background-color: #F8F9FA;
            border-top: 1px solid #E5E7EB;
            padding: 20px;
            text-align: center;
            font-size: 11px;
            color: #6B7280;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>SIGMOID ANALYTICS ENTERPRISE</h1>
            <p>Automated Cybersecurity Advisory Notification</p>
          </div>
          <div class="content">
            <h2 class="alert-title">${advisory.title}</h2>
            
            <table class="metadata-table">
              <tr>
                <td class="metadata-label">Advisory ID</td>
                <td class="metadata-value" style="font-family: monospace; font-weight: 600; color: #C1121F;">${advisory.advisoryId}</td>
              </tr>
              <tr>
                <td class="metadata-label">Severity</td>
                <td class="metadata-value">
                  <span class="badge-severity" style="background-color: ${severityColor};">${advisory.severity}</span>
                </td>
              </tr>
              <tr>
                <td class="metadata-label">Published Date</td>
                <td class="metadata-value">${formattedDate}</td>
              </tr>
              <tr>
                <td class="metadata-label">MITRE Techniques</td>
                <td class="metadata-value" style="font-family: monospace;">${mitreString}</td>
              </tr>
            </table>

            <div class="recommendations">
              <h3>Immediate Actions Recommended:</h3>
              <ul>
                <li>Run active vulnerability scanning on all internal endpoints or servers relating to this advisory.</li>
                <li>Apply the security updates or mitigations detailed in the official advisory link below.</li>
                <li>Ensure SOC monitoring alerts are set up for patterns corresponding to the mapped MITRE techniques.</li>
              </ul>
            </div>

            <a href="${advisory.link}" target="_blank" class="action-btn">View Official Source Advisory</a>
          </div>
          <div class="footer">
            Confidential Alert — Sigmoid Analytics automated warning system.<br>
            Please do not reply directly to this mail.
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Alert] Email sent successfully! MessageId: ${info.messageId}`);
    return true;
  } catch (err: any) {
    console.error(`[Email Alert] Error sending threat email for ${advisory.advisoryId}:`, err);
    return false;
  }
}

export async function checkAndSendUnsentAlerts(): Promise<void> {
  try {
    console.log("[Email Alert] Checking for unsent new CERT-In advisories in database...");
    const unsent = await prisma.certInAdvisory.findMany({
      where: {
        isNew: true,
        emailSent: false
      }
    });

    if (unsent.length === 0) {
      console.log("[Email Alert] No unsent new advisories found.");
      return;
    }

    console.log(`[Email Alert] Found ${unsent.length} unsent new advisories. Triggering emails...`);
    for (const adv of unsent) {
      const success = await sendAdvisoryEmail({
        advisoryId: adv.advisoryId,
        title: adv.title,
        severity: adv.severity,
        publishedDate: adv.publishedDate,
        link: adv.link,
        mitreTechniques: adv.mitreTechniques
      });

      if (success) {
        await prisma.certInAdvisory.update({
          where: { id: adv.id },
          data: { emailSent: true }
        });
      }
      // Brief sleep between emails
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch (err) {
    console.error("[Email Alert] Error checking/sending unsent advisories:", err);
  }
}

export interface ReportEmailData {
  title: string;
  executiveBriefing: string;
  topThreats: { title: string; severity: string; summary: string; recommendedAction: string }[];
  criticalCVEs: { cveId: string; description: string; cvssScore: number | null; isExploited: boolean }[];
  recommendedActions: string[];
  threatStats: { totalArticles: number; criticalCount: number; highCount: number; newCVEs: number; activeActors: number };
}

export async function sendReportEmail(report: ReportEmailData): Promise<boolean> {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER || "securedocverify@gmail.com";
  const pass = process.env.SMTP_PASSWORD || "ekpi xbff losj dvnk";
  const recipient = process.env.ALERT_EMAIL_RECIPIENT || "gokulramms@gmail.com";

  console.log(`[Email Report] Attempting to send report email for "${report.title}" to ${recipient}...`);

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  const statsHtml = report.threatStats ? `
    <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 25px;">
      <div style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; text-align: center;">
        <p style="font-size: 20px; font-weight: 700; color: #3B82F6; margin: 0;">${report.threatStats.totalArticles}</p>
        <p style="font-size: 10px; color: #6B7280; margin: 4px 0 0 0; text-transform: uppercase;">Total Articles</p>
      </div>
      <div style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; text-align: center;">
        <p style="font-size: 20px; font-weight: 700; color: #EF4444; margin: 0;">${report.threatStats.criticalCount}</p>
        <p style="font-size: 10px; color: #6B7280; margin: 4px 0 0 0; text-transform: uppercase;">Critical</p>
      </div>
      <div style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; text-align: center;">
        <p style="font-size: 20px; font-weight: 700; color: #F97316; margin: 0;">${report.threatStats.highCount}</p>
        <p style="font-size: 10px; color: #6B7280; margin: 4px 0 0 0; text-transform: uppercase;">High</p>
      </div>
      <div style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; text-align: center;">
        <p style="font-size: 20px; font-weight: 700; color: #F59E0B; margin: 0;">${report.threatStats.newCVEs}</p>
        <p style="font-size: 10px; color: #6B7280; margin: 4px 0 0 0; text-transform: uppercase;">New CVEs</p>
      </div>
      <div style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; text-align: center;">
        <p style="font-size: 20px; font-weight: 700; color: #8B5CF6; margin: 0;">${report.threatStats.activeActors}</p>
        <p style="font-size: 10px; color: #6B7280; margin: 4px 0 0 0; text-transform: uppercase;">Active Actors</p>
      </div>
    </div>
  ` : '';

  let topThreatsHtml = '';
  if (report.topThreats && report.topThreats.length > 0) {
    topThreatsHtml = `
      <div style="margin-top: 25px; border-top: 1px solid #E5E7EB; padding-top: 20px;">
        <h3 style="font-size: 15px; font-weight: 700; color: #111827; margin-top: 0; margin-bottom: 15px;">
          <span style="color: #EF4444;">⚠</span> Top Threats
        </h3>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${report.topThreats.map(t => {
            const sevColor = t.severity === "CRITICAL" ? "#DC2626" : t.severity === "HIGH" ? "#EA580C" : t.severity === "MEDIUM" ? "#D97706" : "#16A34A";
            return `
              <div style="border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; background-color: #FAFAFA;">
                <div style="margin-bottom: 6px;">
                  <span style="font-size: 11px; font-weight: 700; color: ${sevColor}; text-transform: uppercase; margin-right: 6px;">[${t.severity}]</span>
                  <span style="font-size: 13px; font-weight: 600; color: #1F2937;">${t.title}</span>
                </div>
                <p style="font-size: 12px; color: #4B5563; margin: 0 0 8px 0; line-height: 1.4;">${t.summary}</p>
                ${t.recommendedAction ? `<p style="font-size: 12px; color: #2563EB; font-weight: 500; margin: 0;">&rarr; ${t.recommendedAction}</p>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  let recommendedActionsHtml = '';
  if (report.recommendedActions && report.recommendedActions.length > 0) {
    recommendedActionsHtml = `
      <div style="margin-top: 25px; border-top: 1px solid #E5E7EB; padding-top: 20px;">
        <h3 style="font-size: 15px; font-weight: 700; color: #111827; margin-top: 0; margin-bottom: 15px;">
          <span style="color: #10B981;">&check;</span> Recommended Actions
        </h3>
        <ol style="margin: 0; padding-left: 20px; font-size: 13px; color: #374151; line-height: 1.6;">
          ${report.recommendedActions.map(action => `<li style="margin-bottom: 8px;">${action}</li>`).join('')}
        </ol>
      </div>
    `;
  }

  let cvesHtml = '';
  if (report.criticalCVEs && report.criticalCVEs.length > 0) {
    cvesHtml = `
      <div style="margin-top: 25px; border-top: 1px solid #E5E7EB; padding-top: 20px;">
        <h3 style="font-size: 15px; font-weight: 700; color: #111827; margin-top: 0; margin-bottom: 15px;">
          <span style="color: #F59E0B;">⚡</span> Critical CVEs
        </h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          ${report.criticalCVEs.map(cve => `
            <div style="border: 1px solid #E5E7EB; border-radius: 8px; padding: 10px; background-color: #FAFAFA;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-family: monospace; font-size: 12px; font-weight: 700; color: #2563EB;">${cve.cveId}</span>
                ${cve.cvssScore ? `<span style="font-size: 12px; font-weight: 700; color: #EA580C;">${cve.cvssScore}</span>` : ''}
              </div>
              <p style="font-size: 11px; color: #6B7280; margin: 0; line-height: 1.4;">${cve.description}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  const mailOptions = {
    from: `"Sigmoid Analytics Executive Intelligence" <${user}>`,
    to: recipient,
    subject: `[Sigmoid Analytics] ${report.title}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${report.title}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #F8F9FA;
            color: #111827;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 650px;
            margin: 20px auto;
            background-color: #FFFFFF;
            border: 1px solid #E5E7EB;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
          }
          .header {
            background-color: #1E293B;
            color: #FFFFFF;
            padding: 24px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 20px;
            font-weight: 800;
            letter-spacing: 0.05em;
          }
          .header p {
            margin: 4px 0 0 0;
            font-size: 11px;
            opacity: 0.8;
            text-transform: uppercase;
          }
          .content {
            padding: 30px;
          }
          .report-title {
            font-size: 18px;
            font-weight: 700;
            line-height: 1.4;
            color: #111827;
            margin-top: 0;
            margin-bottom: 20px;
            border-left: 4px solid #3B82F6;
            padding-left: 12px;
          }
          .footer {
            background-color: #F8F9FA;
            border-top: 1px solid #E5E7EB;
            padding: 20px;
            text-align: center;
            font-size: 11px;
            color: #6B7280;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>SIGMOID ANALYTICS</h1>
            <p>Executive Intelligence Briefing</p>
          </div>
          <div class="content">
            <h2 class="report-title">${report.title}</h2>
            
            ${statsHtml}

            <div>
              <h3 style="font-size: 15px; font-weight: 700; color: #111827; margin-top: 0; margin-bottom: 10px;">
                <span style="color: #3B82F6;">🛡</span> Executive Briefing
              </h3>
              <p style="font-size: 13px; color: #374151; line-height: 1.6; margin: 0;">${report.executiveBriefing}</p>
            </div>

            ${topThreatsHtml}
            ${recommendedActionsHtml}
            ${cvesHtml}
          </div>
          <div class="footer">
            Confidential Executive Briefing — Sigmoid Analytics Security Operations.<br>
            Please do not reply directly to this mail.
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Report] Report sent successfully! MessageId: ${info.messageId}`);
    return true;
  } catch (err: any) {
    console.error(`[Email Report] Error sending report email:`, err);
    return false;
  }
}


