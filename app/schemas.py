from typing import Literal
from pydantic import BaseModel, Field


class ExtractedRiskSignal(BaseModel):
    supplier_mentioned: str = Field(
        description="Supplier, factory, port, or vendor name mentioned"
    )
    risk_category: Literal[
        "financial_instability",
        "labor_disruption",
        "geopolitical_trade",
        "logistics_climate",
        "compliance_esg",
    ]
    sentiment_score: float = Field(
        ge=-1.0, le=1.0, description="-1 very negative to +1 positive"
    )
    severity: Literal["low", "medium", "high", "critical"]
    confidence: float = Field(ge=0.0, le=1.0)
    summary: str = Field(description="1-2 sentence operational risk summary")
    recommended_actions: list[str] = Field(
        description="2-4 concrete mitigation actions"
    )