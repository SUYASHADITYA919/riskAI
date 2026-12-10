import os
from google import genai
from google.genai import types
from app.schemas import ExtractedRiskSignal

_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        _client = genai.Client()
    return _client


def extract_risk_from_text(
    headline: str,
    body: str,
    known_suppliers: list[str] | None = None,
) -> ExtractedRiskSignal:
    if os.getenv("MOCK_GEMINI", "false").lower() == "true":
        combined = f"{headline} {body}".lower()
        severity = (
            "high"
            if any(
                k in combined
                for k in ["strike", "halt", "default", "sanction", "flood"]
            )
            else "medium"
        )
        return ExtractedRiskSignal(
            supplier_mentioned=(
                known_suppliers[0] if known_suppliers else "Unknown Supplier"
            ),
            risk_category=(
                "labor_disruption" if "strike" in combined else "logistics_climate"
            ),
            sentiment_score=-0.75 if severity == "high" else -0.35,
            severity=severity,
            confidence=0.88,
            summary=f"Detected potential disruption in signal: {headline or body[:90]}",
            recommended_actions=[
                "Verify inventory buffer and lead times with procurement",
                "Identify backup Tier 1/Tier 2 suppliers in unaffected regions",
            ],
        )

    suppliers_str = ", ".join(known_suppliers or [])
    prompt = f"""
You are a supply chain risk intelligence analyst.
Analyze the incoming signal and extract structured risk intelligence.
Known suppliers in network: {suppliers_str or "None provided"}

Headline: {headline}
Body: {body}
"""
    response = _get_client().models.generate_content(
        model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ExtractedRiskSignal,
            temperature=0.1,
        ),
    )
    return ExtractedRiskSignal.model_validate_json(response.text)