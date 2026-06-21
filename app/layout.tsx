// app/layout.tsx - Root layout

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sigmoid Analytics AI — Cyber Threat Intelligence Platform",
    template: "%s | Sigmoid Analytics AI",
  },
  description:
    "AI-powered threat intelligence platform for SOC analysts. Real-time cybersecurity news, IOC extraction, MITRE ATT&CK mapping, and executive briefings.",
  keywords: ["threat intelligence", "SOC", "cybersecurity", "MITRE ATT&CK", "IOC", "CVE", "AI"],
  authors: [{ name: "Sigmoid Analytics AI" }],
  robots: "noindex,nofollow",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
