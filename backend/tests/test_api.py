"""
Tests for FastAPI endpoints (upload + chat routers).
Uses httpx + TestClient with mocked services.
"""

import os
import sys
from pathlib import Path
from unittest.mock import patch, MagicMock

import pytest
from httpx import AsyncClient, ASGITransport

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

os.environ["OPENAI_API_KEY"] = "sk-test-fake"
os.environ["CHROMA_PERSIST_DIR"] = "/tmp/test_chroma"
os.environ["UPLOAD_DIR"] = "/tmp/test_uploads"

from main import app


@pytest.fixture
def sample_pdf_bytes():
    return b"""%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >> endobj
xref
0 4
trailer << /Size 4 /Root 1 0 R >>
startxref
0
%%EOF"""


class TestHealthEndpoints:
    """Test health and root endpoints."""

    @pytest.mark.asyncio
    async def test_root(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.get("/")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ok"

    @pytest.mark.asyncio
    async def test_health(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.get("/health")
        assert resp.status_code == 200
        assert resp.json()["status"] == "healthy"


class TestUploadEndpoint:
    """Test /upload endpoint."""

    @pytest.mark.asyncio
    async def test_upload_rejects_non_pdf(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.post(
                "/upload",
                files={"file": ("test.txt", b"hello world", "text/plain")},
            )
        assert resp.status_code == 400
        assert "PDF" in resp.json()["detail"]

    @pytest.mark.asyncio
    async def test_upload_rejects_empty_pdf(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.post(
                "/upload",
                files={"file": ("empty.pdf", b"", "application/pdf")},
            )
        assert resp.status_code == 400
        assert "empty" in resp.json()["detail"].lower()

    @pytest.mark.asyncio
    @patch("routers.upload.ingest_document")
    @patch("routers.upload.save_upload_file")
    @patch("routers.upload.cleanup_upload_file")
    async def test_upload_success(self, mock_cleanup, mock_save, mock_ingest, sample_pdf_bytes):
        mock_save.return_value = "/tmp/test.pdf"
        mock_ingest.return_value = {
            "doc_id": "test-doc-id",
            "collection_name": "doc_test",
            "total_chunks": 15,
            "filename": "document.pdf",
        }

        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.post(
                "/upload",
                files={"file": ("document.pdf", sample_pdf_bytes, "application/pdf")},
            )
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ready"
        assert data["doc_id"] == "test-doc-id"
        assert data["total_chunks"] == 15
        mock_cleanup.assert_called_once()

    @pytest.mark.asyncio
    @patch("routers.upload.ingest_document")
    @patch("routers.upload.save_upload_file")
    @patch("routers.upload.cleanup_upload_file")
    async def test_upload_ingestion_failure(self, mock_cleanup, mock_save, mock_ingest, sample_pdf_bytes):
        mock_save.return_value = "/tmp/test.pdf"
        mock_ingest.side_effect = ValueError("Could not extract any text")

        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.post(
                "/upload",
                files={"file": ("bad.pdf", sample_pdf_bytes, "application/pdf")},
            )
        assert resp.status_code == 422


class TestChatEndpoint:
    """Test /chat endpoint."""

    @pytest.mark.asyncio
    async def test_chat_rejects_empty_question(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.post(
                "/chat",
                json={"question": "   ", "session_id": "s1", "doc_id": "d1"},
            )
        assert resp.status_code == 400

    @pytest.mark.asyncio
    async def test_chat_rejects_empty_doc_id(self):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.post(
                "/chat",
                json={"question": "Hello?", "session_id": "s1", "doc_id": "  "},
            )
        assert resp.status_code == 400

    @pytest.mark.asyncio
    @patch("routers.chat.ask_question")
    async def test_chat_success(self, mock_ask):
        mock_ask.return_value = {
            "answer": "The document discusses AI.",
            "sources": [
                {"content": "AI is...", "page": 1, "source": "doc.pdf"},
            ],
        }

        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.post(
                "/chat",
                json={"question": "What is this about?", "session_id": "s1", "doc_id": "d1"},
            )
        assert resp.status_code == 200
        data = resp.json()
        assert "AI" in data["answer"]
        assert len(data["sources"]) == 1

    @pytest.mark.asyncio
    @patch("routers.chat.clear_session")
    async def test_delete_session(self, mock_clear):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            resp = await client.delete("/chat/test-session")
        assert resp.status_code == 200
        assert resp.json()["status"] == "cleared"
        mock_clear.assert_called_once_with("test-session")
