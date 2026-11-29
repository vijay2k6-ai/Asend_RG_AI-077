"""SQLite database connection and operations for ScamShield AI."""

import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Generator

DEFAULT_DB_PATH = Path(__file__).resolve().parent / "scamshield.db"


def get_db_path() -> str:
    """Return the configured SQLite database file path."""
    env_path = os.getenv("DATABASE_PATH")
    if not env_path:
        return str(DEFAULT_DB_PATH)
    path = Path(env_path)
    if not path.is_absolute():
        path = Path(__file__).resolve().parent / path
    return str(path)


@contextmanager
def get_connection() -> Generator[sqlite3.Connection, None, None]:
    """Provide a SQLite connection with row access by column name."""
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    """Create the analyses table if it does not already exist."""
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                input_type TEXT NOT NULL,
                category TEXT NOT NULL,
                risk_score INTEGER NOT NULL,
                reasons TEXT NOT NULL,
                recommendation TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


def _row_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    """Convert a SQLite row into a JSON-serializable dictionary."""
    return {
        "id": row["id"],
        "content": row["content"],
        "input_type": row["input_type"],
        "category": row["category"],
        "risk_score": row["risk_score"],
        "reasons": json.loads(row["reasons"]),
        "recommendation": row["recommendation"],
        "created_at": row["created_at"],
    }


def save_analysis(
    content: str,
    input_type: str,
    category: str,
    risk_score: int,
    reasons: list[str],
    recommendation: str,
) -> dict[str, Any]:
    """Save a completed analysis record to SQLite and return the stored row."""
    created_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    reasons_json = json.dumps(reasons)

    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO analyses (
                content, input_type, category, risk_score, reasons, recommendation, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (content, input_type, category, risk_score, reasons_json, recommendation, created_at),
        )
        new_id = cursor.lastrowid
        row = conn.execute("SELECT * FROM analyses WHERE id = ?", (new_id,)).fetchone()

    return _row_to_dict(row)


def get_history(limit: int = 50, offset: int = 0) -> list[dict[str, Any]]:
    """Return saved analysis records ordered from newest to oldest."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT * FROM analyses
            ORDER BY id DESC
            LIMIT ? OFFSET ?
            """,
            (limit, offset),
        ).fetchall()

    return [_row_to_dict(row) for row in rows]


def get_stats() -> dict[str, Any]:
    """Compute dashboard statistics from all saved analysis records."""
    categories = {
        "Safe": 0,
        "Suspicious": 0,
        "Potentially Fraudulent": 0,
    }
    input_types = {
        "text": 0,
        "email": 0,
        "url": 0,
        "phone": 0,

    }

    with get_connection() as conn:
        summary = conn.execute(
            """
            SELECT
                COUNT(*) AS total_analyses,
                COALESCE(AVG(risk_score), 0) AS average_risk_score
            FROM analyses
            """
        ).fetchone()

        category_rows = conn.execute(
            "SELECT category, COUNT(*) AS count FROM analyses GROUP BY category"
        ).fetchall()
        for row in category_rows:
            if row["category"] in categories:
                categories[row["category"]] = row["count"]

        type_rows = conn.execute(
            "SELECT input_type, COUNT(*) AS count FROM analyses GROUP BY input_type"
        ).fetchall()
        for row in type_rows:
            if row["input_type"] in input_types:
                input_types[row["input_type"]] = row["count"]

    return {
        "total_analyses": summary["total_analyses"],
        "average_risk_score": round(float(summary["average_risk_score"]), 2),
        "by_category": categories,
        "by_input_type": input_types,
    }
