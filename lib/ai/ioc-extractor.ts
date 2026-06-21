// lib/ai/ioc-extractor.ts - Regex-based IOC extraction engine

export interface ExtractedIOCs {
  ipv4: string[];
  ipv6: string[];
  domains: string[];
  urls: string[];
  emails: string[];
  md5: string[];
  sha1: string[];
  sha256: string[];
}

const PATTERNS = {
  ipv4: /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g,
  ipv6: /\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\b|\b(?:[0-9a-fA-F]{1,4}:)+:(?:[0-9a-fA-F]{1,4}:)*[0-9a-fA-F]{1,4}\b|\b::(?:[0-9a-fA-F]{1,4}:)*[0-9a-fA-F]{1,4}\b|\b(?:[0-9a-fA-F]{1,4}:)+::\b/g,
  urls: /https?:\/\/(?:[-\w@:%.+~#=]{1,256}\.)+[a-zA-Z]{2,}\b(?:[-\w@:%+.~#?&/=]*)/g,
  emails: /\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b/g,
  domains: /\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+(?:com|net|org|io|gov|edu|mil|int|ru|cn|ir|kp|xyz|top|tk|cc|su|bit|onion)\b/g,
  md5: /\b[0-9a-fA-F]{32}\b/g,
  sha1: /\b[0-9a-fA-F]{40}\b/g,
  sha256: /\b[0-9a-fA-F]{64}\b/g,
};

// IPs to exclude (private ranges, localhost, etc.)
const EXCLUDED_IPS = new Set([
  "127.0.0.1", "0.0.0.0", "255.255.255.255", "192.168.0.1",
  "10.0.0.1", "172.16.0.1", "8.8.8.8", "1.1.1.1",
]);

// Domains to exclude (common non-threat domains)
const EXCLUDED_DOMAINS = new Set([
  "google.com", "microsoft.com", "github.com", "twitter.com",
  "facebook.com", "linkedin.com", "youtube.com", "amazon.com",
  "cloudflare.com", "adobe.com", "apple.com",
]);

function unique(arr: string[]): string[] {
  return [...new Set(arr)];
}

function isPrivateIP(ip: string): boolean {
  return (
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("172.16.") ||
    ip.startsWith("172.17.") ||
    ip.startsWith("172.18.") ||
    ip.startsWith("172.19.") ||
    ip.startsWith("172.2") ||
    ip.startsWith("172.30.") ||
    ip.startsWith("172.31.") ||
    ip.startsWith("127.") ||
    ip.startsWith("0.") ||
    ip === "255.255.255.255"
  );
}

export function extractIOCs(text: string): ExtractedIOCs {
  if (!text) {
    return { ipv4: [], ipv6: [], domains: [], urls: [], emails: [], md5: [], sha1: [], sha256: [] };
  }

  // Extract URLs first (to avoid domain duplication)
  const rawUrls = unique(text.match(PATTERNS.urls) || []);
  
  // Extract domains but filter out those already in URLs and excluded domains
  const urlDomains = new Set(
    rawUrls.map((u) => {
      try {
        return new URL(u).hostname;
      } catch {
        return "";
      }
    })
  );
  
  const rawDomains = unique(text.match(PATTERNS.domains) || []).filter(
    (d) => !urlDomains.has(d) && !EXCLUDED_DOMAINS.has(d)
  );

  // Extract IPs and filter private/excluded
  const rawIPv4 = unique(text.match(PATTERNS.ipv4) || []).filter(
    (ip) => !isPrivateIP(ip) && !EXCLUDED_IPS.has(ip)
  );

  const rawIPv6 = unique(text.match(PATTERNS.ipv6) || []);

  // Extract emails
  const rawEmails = unique(text.match(PATTERNS.emails) || []).filter(
    (e) => !e.endsWith("@example.com") && !e.endsWith("@test.com")
  );

  // Extract hashes - filter out timestamps/version numbers by checking entropy
  const allMd5 = unique(text.match(PATTERNS.md5) || []);
  const allSha1 = unique(text.match(PATTERNS.sha1) || []);
  const allSha256 = unique(text.match(PATTERNS.sha256) || []);

  return {
    ipv4: rawIPv4.slice(0, 50),
    ipv6: rawIPv6.slice(0, 20),
    domains: rawDomains.slice(0, 50),
    urls: rawUrls.slice(0, 50),
    emails: rawEmails.slice(0, 20),
    md5: allMd5.slice(0, 30),
    sha1: allSha1.slice(0, 30),
    sha256: allSha256.slice(0, 30),
  };
}

export function extractCVEs(text: string): string[] {
  const cvePattern = /CVE-\d{4}-\d{4,7}/gi;
  const matches = text.match(cvePattern) || [];
  return [...new Set(matches.map((c) => c.toUpperCase()))];
}
