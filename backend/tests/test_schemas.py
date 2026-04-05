"""
Tests for Pydantic schemas (models).
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from models.schemas import (
    UploadResponse,
    ChatRequest,
    ChatResponse,
    SourceChunk,
    ErrorResponse,
)


class TestSchemas:
    """Test all Pydantic request/response models."""

    def test_upload_response(self):
        resp = UploadResponse(
            status="ready",
            doc_id="abc-123",
            filename="test.pdf",
            total_chunks=42,
            message="Processed successfully",
        )
        assert resp.status == "ready"
        assert resp.doc_id == "abc-123"
        assert resp.total_chunks == 42

    def test_chat_request(self):
        req = ChatRequest(
            question="What is this about?",
            session_id="sess-1",
            doc_id="doc-1",
        )
        assert req.question == "What is this about?"
        assert req.session_id == "sess-1"

    def test_source_chunk_defaults(self):
        chunk = SourceChunk(content="Some text here")
        assert chunk.content == "Some text here"
        assert chunk.page is None
        assert chunk.source is None

    def test_source_chunk_with_values(self):
        chunk = SourceChunk(content="Text", page=5, source="doc.pdf")
        assert chunk.page == 5
        assert chunk.source == "doc.pdf"

    def test_chat_response(self):
        resp = ChatResponse(
            answer="The document says...",
            session_id="sess-1",
            sources=[SourceChunk(content="chunk text", page=1)],
        )
        assert resp.answer == "The document says..."
        assert len(resp.sources) == 1

    def test_chat_response_empty_sources(self):
        resp = ChatResponse(answer="Answer", session_id="s1")
        assert resp.sources == []

    def test_error_response(self):
        err = ErrorResponse(detail="Something went wrong")
        assert err.detail == "Something went wrong"
