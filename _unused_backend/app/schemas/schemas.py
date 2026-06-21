from pydantic import BaseModel, HttpUrl, Field
from typing import List, Optional
from datetime import datetime

class ThreatAnalysisBase(BaseModel):
    executive_summary: str
    technical_summary: str
    risk_assessment: str
    threat_actors: Optional[str] = None
    malware_families: Optional[str] = None
    confidence_score: float

class ThreatAnalysis(ThreatAnalysisBase):
    id: str
    article_id: str
    
    class Config:
        from_attributes = True

class IOCBase(BaseModel):
    type: str
    value: str
    context: Optional[str] = None

class IOC(IOCBase):
    id: str
    article_id: str
    
    class Config:
        from_attributes = True

class CVEBase(BaseModel):
    cve_id: str
    description: str
    cvss_score: Optional[float] = None
    severity: str
    published_date: Optional[datetime] = None
    is_kev: bool = False

class CVE(CVEBase):
    id: str
    
    class Config:
        from_attributes = True

class ArticleBase(BaseModel):
    title: str
    url: HttpUrl
    source: str
    published_at: datetime
    severity: str = "UNKNOWN"

class ArticleCreate(ArticleBase):
    pass

class Article(ArticleBase):
    id: str
    ingested_at: datetime
    is_analyzed: bool
    analysis: Optional[ThreatAnalysis] = None
    iocs: List[IOC] = []
    
    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: str
    name: str
    role: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: str
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
