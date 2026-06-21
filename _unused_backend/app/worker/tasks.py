import feedparser
from datetime import datetime, timedelta, timezone
from celery import Celery
from urllib.parse import urlparse
from app.core.config import settings
from app.db.database import SessionLocal
from app.models.models import Article
import logging
from dateutil import parser as date_parser
import requests

logger = logging.getLogger(__name__)

celery_app = Celery(
    "worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

# Mandatory Rule #2: Approved Sources Strict Allowlist
APPROVED_SOURCES = {
    "CISA": "https://www.cisa.gov/uscert/ncas/alerts.xml",
    "NIST": "https://nvd.nist.gov/feeds/xml/cve/misc/nvd-rss.xml",
    "MITRE": "https://attack.mitre.org/docs/rss.xml",
    "The Hacker News": "https://feeds.feedburner.com/TheHackersNews",
    "KrebsOnSecurity": "https://krebsonsecurity.com/feed/",
    "Dark Reading": "https://www.darkreading.com/rss.xml",
    "BleepingComputer": "https://www.bleepingcomputer.com/feed/",
    "SANS ISC": "https://isc.sans.edu/rssfeed.xml",
    "Microsoft Security Blog": "https://www.microsoft.com/security/blog/feed/",
    "Google Cloud Security Blog": "https://cloud.google.com/blog/products/identity-security/rss",
    "Cisco Talos": "https://blog.talosintelligence.com/rss/",
    "CrowdStrike": "https://www.crowdstrike.com/blog/feed/",
    "Palo Alto Unit42": "https://unit42.paloaltonetworks.com/feed/",
    "Mandiant": "https://www.mandiant.com/resources/blog/rss.xml"
}

FORBIDDEN_DOMAINS = ["example.com", "example.org", "test.com", "localhost"]

def validate_domain(url: str, source_name: str) -> bool:
    """Domain Validation Engine"""
    try:
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        
        # 1. Must use HTTPS
        if parsed.scheme != "https":
            logger.warning(f"Domain rejected (Not HTTPS): {url}")
            return False
            
        # 2. Reject Forbidden Domains
        for forbidden in FORBIDDEN_DOMAINS:
            if forbidden in domain:
                logger.warning(f"Domain rejected (Forbidden): {domain}")
                return False
                
        # 3. Must belong to Approved Source List
        allowed = False
        for allowed_url in APPROVED_SOURCES.values():
            if urlparse(allowed_url).netloc.lower() in domain or domain in urlparse(allowed_url).netloc.lower():
                allowed = True
                break
                
        if not allowed:
            logger.warning(f"Domain rejected (Not in Allowlist): {domain}")
            return False
            
        # 4. Reachability Check
        response = requests.head(url, timeout=5, allow_redirects=True)
        if response.status_code >= 400:
            logger.warning(f"Domain rejected (Unreachable HTTP {response.status_code}): {url}")
            return False
            
        return True
    except Exception as e:
        logger.error(f"Domain validation error for {url}: {e}")
        return False

@celery_app.task(name="ingest_feeds")
def ingest_feeds():
    """Hourly pipeline with strict 24h filter and Domain Validation Engine."""
    db = SessionLocal()
    now = datetime.now(timezone.utc)
    cutoff_time = now - timedelta(hours=24)
    
    try:
        for source_name, feed_url in APPROVED_SOURCES.items():
            logger.info(f"Fetching: {source_name}")
            feed = feedparser.parse(feed_url)
            
            for entry in feed.entries:
                link = entry.get('link')
                if not link:
                    continue
                    
                # Domain Validation Engine
                if not validate_domain(link, source_name):
                    continue
                    
                # 24 Hour Filter
                pub_date_str = entry.get('published', entry.get('updated'))
                if not pub_date_str:
                    logger.warning(f"Discarding: Missing timestamp")
                    continue
                
                try:
                    pub_date = date_parser.parse(pub_date_str)
                    if pub_date.tzinfo is None:
                        pub_date = pub_date.replace(tzinfo=timezone.utc)
                except Exception as e:
                    logger.error(f"Failed to parse date: {e}")
                    continue

                if pub_date < cutoff_time:
                    logger.info(f"Discarding old article: {entry.get('title')}")
                    continue
                
                # Duplicate Check
                if db.query(Article).filter(Article.url == link).first():
                    continue
                
                # Store
                new_article = Article(
                    title=entry.get('title'),
                    url=link,
                    source=source_name,
                    published_at=pub_date,
                    is_analyzed=False
                )
                db.add(new_article)
                db.commit()
                db.refresh(new_article)
                
    except Exception as e:
        db.rollback()
        logger.error(f"Ingestion failed: {e}")
    finally:
        db.close()

celery_app.conf.beat_schedule = {
    'ingest-every-hour': {
        'task': 'ingest_feeds',
        'schedule': 3600.0,
    },
}
