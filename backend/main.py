"""FastAPI application and API endpoints for ScamShield AI."""

import os
from contextlib import asynccontextmanager
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from ai_integration import USING_DETECTOR_MODULE, run_analysis
from database import get_history, get_stats, init_db, save_analysis

load_dotenv()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize SQLite database tables when the server starts."""
    init_db()
    yield


app = FastAPI(
    title="ScamShield AI Backend",
    description="REST API for scam, phishing, and digital fraud detection.",
    version="1.0.0",
    lifespan=lifespan,
)

raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    """Request body for POST /api/analyze."""

    content: str = Field(..., min_length=1, description="Text, email body, or URL to analyze.")
    input_type: Literal["text", "sms", "email", "url", "phone"] = Field(
        ...,
        description="Type of input: 'text', 'sms', 'email', 'url', or 'phone'.",
    )

    @field_validator("content")
    @classmethod
    def content_must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("content must not be empty or whitespace only")
        return cleaned


class AnalyzeResponse(BaseModel):
    """Response body for POST /api/analyze."""

    id: int
    category: Literal["Safe", "Suspicious", "Potentially Fraudulent"]
    risk_score: int = Field(..., ge=0, le=100)
    reasons: list[str]
    recommendation: str
    created_at: str


class HistoryItem(AnalyzeResponse):
    """Single stored analysis item returned by GET /api/history."""

    content: str
    input_type: Literal["text", "sms", "email", "url", "phone"]
class StatsResponse(BaseModel):
    """Aggregated dashboard statistics returned by GET /api/stats."""

    total_analyses: int
    average_risk_score: float
    by_category: dict[str, int]
    by_input_type: dict[str, int]


@app.get("/health")
def health_check() -> dict[str, object]:
    """Check whether the backend is running."""
    return {
        "status": "ok",
        "service": "ScamShield AI Backend",
        "detector_module_loaded": USING_DETECTOR_MODULE,
    }


@app.post("/api/analyze", response_model=AnalyzeResponse, status_code=201)
def analyze_content(payload: AnalyzeRequest) -> AnalyzeResponse:
    """Analyze text, email, or URL content and store the result in SQLite."""
    try:
        result = run_analysis(payload.content, payload.input_type)
        saved = save_analysis(
            content=payload.content,
            input_type=payload.input_type,
            category=result["category"],
            risk_score=result["risk_score"],
            reasons=result["reasons"],
            recommendation=result["recommendation"],
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {exc}") from exc

    return AnalyzeResponse(
        id=saved["id"],
        category=saved["category"],
        risk_score=saved["risk_score"],
        reasons=saved["reasons"],
        recommendation=saved["recommendation"],
        created_at=saved["created_at"],
    )


@app.get("/api/history", response_model=list[HistoryItem])
def read_history(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[HistoryItem]:
    """Retrieve previous analysis results from SQLite."""
    rows = get_history(limit=limit, offset=offset)
    return [HistoryItem(**row) for row in rows]


@app.get("/api/stats", response_model=StatsResponse)
def read_stats() -> StatsResponse:
    """Return dashboard statistics computed from saved SQLite records."""
    stats = get_stats()
    return StatsResponse(**stats)
