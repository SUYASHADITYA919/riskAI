import os
from datetime import datetime, timezone
from uuid import uuid4
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI
from pydantic import BaseModel, Field
from app.extractor import extract_risk_from_text

load_dotenv()

app = FastAPI(title="Supply Chain Agentic AI Engine")

SEVERITY_BASE = {"low": 15, "medium": 40, "high": 70, "critical": 90}


class SignalInput(BaseModel):
    event_id: str = Field(default_factory=lambda: str(uuid4()))
    headline: str = ""
    content: str
    source: str = "manual_test"
    supplier_id: str | None = None
    supplier_tier: int = Field(default=2, ge=1, le=3)
    known_suppliers: list[str] = Field(default_factory=list)


def compute_risk_score(
    severity: str, confidence: float, sentiment: float, tier: int
) -> int:
    tier_weight = {1: 1.15, 2: 1.0, 3: 0.85}.get(tier, 1.0)
    negativity_boost = max(0.0, -sentiment) * 15
    raw = (SEVERITY_BASE[severity] * confidence + negativity_boost) * tier_weight
    return max(0, min(100, round(raw)))


def persist_bigquery(row: dict) -> None:
    if os.getenv("MOCK_GCP", "true").lower() == "true":
        return
    from google.cloud import bigquery

    table = os.environ["BQ_RISK_TABLE"]
    client = bigquery.Client()
    errors = client.insert_rows_json(table, [row])
    if errors:
        raise RuntimeError(f"BigQuery insert failed: {errors}")


async def notify_node_backend(event_record: dict, actions: list[str]) -> None:
    if os.getenv("SKIP_NODE_SYNC", "true").lower() == "true":
        return
    node_url = os.getenv("NODE_API_URL", "http://localhost:5000")
    secret = os.getenv("AGENT_SHARED_SECRET", "")
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.post(
            f"{node_url}/api/internal/risk-update",
            headers={"X-Agent-Secret": secret},
            json={"event": event_record, "recommended_actions": actions},
        )
        resp.raise_for_status()


@app.get("/health")
def health():
    return {"status": "ok", "python": "3.14.5"}


@app.post("/agents/process-signal")
async def process_signal(payload: SignalInput):
    extracted = extract_risk_from_text(
        headline=payload.headline,
        body=payload.content,
        known_suppliers=payload.known_suppliers,
    )
    score = compute_risk_score(
        extracted.severity,
        extracted.confidence,
        extracted.sentiment_score,
        payload.supplier_tier,
    )
    event_record = {
        "event_id": payload.event_id,
        "supplier_id": payload.supplier_id,
        "supplier_name": extracted.supplier_mentioned,
        "tier": payload.supplier_tier,
        "category": extracted.risk_category,
        "severity": extracted.severity,
        "risk_score": score,
        "confidence": extracted.confidence,
        "summary": extracted.summary,
        "source": payload.source,
        "ingested_at": datetime.now(timezone.utc).isoformat(),
    }

    persist_bigquery(event_record)
    await notify_node_backend(event_record, extracted.recommended_actions)

    return {
        "status": "processed",
        "risk_score": score,
        "extracted": extracted.model_dump(),
        "event": event_record,
    }