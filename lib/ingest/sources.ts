// lib/ingest/sources.ts - Feed source registry

export interface FeedSource {
  id: string;
  name: string;
  url: string;
  type: "rss" | "scrape";
  logo: string;
  category: string;
  enabled: boolean;
}

export const FEED_SOURCES: FeedSource[] = [
  {
    id: "thehackernews",
    name: "The Hacker News",
    url: "https://feeds.feedburner.com/TheHackersNews",
    type: "rss",
    logo: "🔴",
    category: "General",
    enabled: true,
  },
  {
    id: "krebsonsecurity",
    name: "Krebs on Security",
    url: "https://krebsonsecurity.com/feed/",
    type: "rss",
    logo: "🔐",
    category: "General",
    enabled: true,
  },
  {
    id: "darkreading",
    name: "Dark Reading",
    url: "https://www.darkreading.com/rss_simple.asp",
    type: "rss",
    logo: "🌑",
    category: "General",
    enabled: true,
  },
  {
    id: "cyberscoop",
    name: "CyberScoop",
    url: "https://cyberscoop.com/feed/",
    type: "rss",
    logo: "📡",
    category: "Policy",
    enabled: true,
  },
  {
    id: "bleepingcomputer",
    name: "BleepingComputer",
    url: "https://www.bleepingcomputer.com/feed/",
    type: "rss",
    logo: "💻",
    category: "Technical",
    enabled: true,
  },
  {
    id: "sans",
    name: "SANS ISC",
    url: "https://isc.sans.edu/rssfeed_full.xml",
    type: "rss",
    logo: "🛡️",
    category: "Technical",
    enabled: true,
  },
  {
    id: "microsoft",
    name: "Microsoft Security",
    url: "https://www.microsoft.com/en-us/security/blog/feed/",
    type: "rss",
    logo: "🪟",
    category: "Vendor",
    enabled: true,
  },
  {
    id: "googlecloud",
    name: "Google Cloud Security",
    url: "https://cloud.google.com/blog/topics/threat-intelligence/rss.xml",
    type: "rss",
    logo: "☁️",
    category: "Vendor",
    enabled: true,
  },
  {
    id: "unit42",
    name: "Palo Alto Unit 42",
    url: "https://unit42.paloaltonetworks.com/feed/",
    type: "rss",
    logo: "🦁",
    category: "Threat Intel",
    enabled: true,
  },
  {
    id: "crowdstrike",
    name: "CrowdStrike",
    url: "https://www.crowdstrike.com/blog/feed/",
    type: "rss",
    logo: "🦅",
    category: "Threat Intel",
    enabled: true,
  },
  {
    id: "talos",
    name: "Cisco Talos",
    url: "https://blog.talosintelligence.com/feeds/posts/default",
    type: "rss",
    logo: "🔷",
    category: "Threat Intel",
    enabled: true,
  },
  {
    id: "cisa",
    name: "CISA",
    url: "https://www.cisa.gov/cybersecurity-advisories/all.xml",
    type: "rss",
    logo: "🇺🇸",
    category: "Government",
    enabled: true,
  },
  {
    id: "nvd",
    name: "NIST NVD",
    url: "https://nvd.nist.gov/feeds/xml/cve/misc/nvd-rss.xml",
    type: "rss",
    logo: "📊",
    category: "Vulnerability",
    enabled: true,
  },
];
