from sqlalchemy import Column, String, Boolean, DateTime, Float, Integer, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.db.database import Base
from datetime import datetime
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    name = Column(String, nullable=False)
    role = Column(String, default="ANALYST")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Article(Base):
    __tablename__ = "articles"
    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    url = Column(String, unique=True, nullable=False)
    source = Column(String, nullable=False)
    published_at = Column(DateTime, nullable=False)
    ingested_at = Column(DateTime, default=datetime.utcnow)
    is_analyzed = Column(Boolean, default=False)
    severity = Column(String, default="UNKNOWN")
    
    analysis = relationship("ThreatAnalysis", back_populates="article", uselist=False, cascade="all, delete-orphan")
    iocs = relationship("IOC", back_populates="article", cascade="all, delete-orphan")
    cves = relationship("ArticleCVE", back_populates="article", cascade="all, delete-orphan")

class ThreatAnalysis(Base):
    __tablename__ = "threat_analyses"
    id = Column(String, primary_key=True, default=generate_uuid)
    article_id = Column(String, ForeignKey("articles.id", ondelete="CASCADE"), unique=True)
    executive_summary = Column(Text, nullable=False)
    technical_summary = Column(Text, nullable=False)
    risk_assessment = Column(String, nullable=False)
    threat_actors = Column(String)
    malware_families = Column(String)
    confidence_score = Column(Float, default=0.0)
    
    article = relationship("Article", back_populates="analysis")

class IOC(Base):
    __tablename__ = "iocs"
    id = Column(String, primary_key=True, default=generate_uuid)
    type = Column(String, nullable=False) # IPv4, Domains, etc.
    value = Column(String, nullable=False)
    context = Column(Text)
    article_id = Column(String, ForeignKey("articles.id", ondelete="CASCADE"))
    
    article = relationship("Article", back_populates="iocs")

class CVE(Base):
    __tablename__ = "cves"
    id = Column(String, primary_key=True, default=generate_uuid)
    cve_id = Column(String, unique=True, nullable=False)
    description = Column(Text, nullable=False)
    cvss_score = Column(Float)
    severity = Column(String, default="UNKNOWN")
    published_date = Column(DateTime)
    is_kev = Column(Boolean, default=False)
    
    articles = relationship("ArticleCVE", back_populates="cve")

class ArticleCVE(Base):
    __tablename__ = "article_cves"
    id = Column(String, primary_key=True, default=generate_uuid)
    article_id = Column(String, ForeignKey("articles.id", ondelete="CASCADE"))
    cve_id = Column(String, ForeignKey("cves.id", ondelete="CASCADE"))
    
    article = relationship("Article", back_populates="cves")
    cve = relationship("CVE", back_populates="articles")
