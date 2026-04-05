"""
Session Manager — Tracks active document sessions.
Maps session_id → doc metadata for the frontend to reference.
"""

from typing import Dict, Optional
from datetime import datetime


_sessions: Dict[str, dict] = {}


def create_session(session_id: str, doc_id: str, filename: str, total_chunks: int):
    """Register a new session after document ingestion."""
    _sessions[session_id] = {
        "session_id": session_id,
        "doc_id": doc_id,
        "filename": filename,
        "total_chunks": total_chunks,
        "created_at": datetime.utcnow().isoformat(),
        "message_count": 0,
    }


def get_session(session_id: str) -> Optional[dict]:
    """Retrieve a session by ID."""
    return _sessions.get(session_id)


def increment_message_count(session_id: str):
    """Increment message counter for a session."""
    if session_id in _sessions:
        _sessions[session_id]["message_count"] += 1


def delete_session(session_id: str) -> bool:
    """Delete a session. Returns True if it existed."""
    if session_id in _sessions:
        del _sessions[session_id]
        return True
    return False


def list_sessions() -> list:
    """Return all active sessions."""
    return list(_sessions.values())
