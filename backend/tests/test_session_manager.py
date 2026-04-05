"""
Tests for the session_manager service.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from services.session_manager import (
    create_session,
    get_session,
    increment_message_count,
    delete_session,
    list_sessions,
    _sessions,
)


class TestSessionManager:
    """Test suite for session manager."""

    def setup_method(self):
        """Clear sessions before each test."""
        _sessions.clear()

    def test_create_session(self):
        create_session("sess-1", "doc-abc", "test.pdf", 10)
        session = get_session("sess-1")
        assert session is not None
        assert session["doc_id"] == "doc-abc"
        assert session["filename"] == "test.pdf"
        assert session["total_chunks"] == 10
        assert session["message_count"] == 0

    def test_get_nonexistent_session(self):
        result = get_session("nonexistent")
        assert result is None

    def test_increment_message_count(self):
        create_session("sess-2", "doc-xyz", "file.pdf", 5)
        increment_message_count("sess-2")
        increment_message_count("sess-2")
        session = get_session("sess-2")
        assert session["message_count"] == 2

    def test_increment_nonexistent_session(self):
        # Should not raise
        increment_message_count("ghost")

    def test_delete_session(self):
        create_session("sess-3", "doc-del", "delete.pdf", 3)
        assert delete_session("sess-3") is True
        assert get_session("sess-3") is None

    def test_delete_nonexistent_session(self):
        assert delete_session("ghost") is False

    def test_list_sessions(self):
        create_session("s1", "d1", "a.pdf", 1)
        create_session("s2", "d2", "b.pdf", 2)
        sessions = list_sessions()
        assert len(sessions) == 2
        filenames = {s["filename"] for s in sessions}
        assert filenames == {"a.pdf", "b.pdf"}

    def test_list_sessions_empty(self):
        assert list_sessions() == []
