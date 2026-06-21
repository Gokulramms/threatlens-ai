import google.generativeai as genai
from app.core.config import settings
from app.schemas.schemas import ThreatAnalysisBase
import json
import logging

logger = logging.getLogger(__name__)

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)

# Use the requested Flash model
MODEL_NAME = "gemini-2.5-flash"

PROMPT_TEMPLATE = """
You are a Principal Security Analyst. Analyze the following threat intelligence article and extract structured data.
Return ONLY valid JSON matching this schema:
{
  "executive_summary": "High level summary for CISOs",
  "technical_summary": "Technical details for SOC analysts",
  "risk_assessment": "CRITICAL, HIGH, MEDIUM, or LOW",
  "threat_actors": "Name of actor if mentioned, else null",
  "malware_families": "Name of malware if mentioned, else null",
  "confidence_score": 0.0 to 1.0 representing your confidence in the article's factual accuracy
}

Article Content:
{content}
"""

def analyze_article_content(content: str) -> ThreatAnalysisBase:
    if not settings.GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not configured.")
        
    model = genai.GenerativeModel(MODEL_NAME)
    prompt = PROMPT_TEMPLATE.format(content=content)
    
    try:
        # Request JSON output
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        data = json.loads(response.text)
        
        confidence = float(data.get("confidence_score", 0.0))
        
        # Anti-Hallucination System (Rule #3)
        if confidence < 0.80:
            logger.warning(f"Anti-Hallucination triggered. Discarding low confidence analysis (Score: {confidence})")
            raise ValueError(f"Analysis rejected due to low confidence score ({confidence})")
            
        return ThreatAnalysisBase(
            executive_summary=data.get("executive_summary", "No summary provided"),
            technical_summary=data.get("technical_summary", "No technical details provided"),
            risk_assessment=data.get("risk_assessment", "UNKNOWN"),
            threat_actors=data.get("threat_actors"),
            malware_families=data.get("malware_families"),
            confidence_score=confidence
        )
    except Exception as e:
        logger.error(f"Gemini analysis failed: {e}")
        raise e
