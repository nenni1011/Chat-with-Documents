"""
Tests for the ingestion service — uses mocks to avoid real OpenAI/Chroma calls.
"""

import os
import sys
import uuid
import tempfile
from pathlib import Path
from unittest.mock import patch, MagicMock

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

os.environ["OPENAI_API_KEY"] = "sk-test-fake"
os.environ["CHROMA_PERSIST_DIR"] = "/tmp/test_chroma"
os.environ["UPLOAD_DIR"] = "/tmp/test_uploads"

from services.ingestion import save_upload_file, cleanup_upload_file


class TestSaveUploadFile:
    """Test file saving utility."""

    def setup_method(self):
        os.makedirs("/tmp/test_uploads", exist_ok=True)

    def test_save_upload_file(self):
        content = b"fake pdf content"
        path = save_upload_file(content, "test_doc.pdf")
        assert os.path.exists(path)
        assert path.endswith("test_doc.pdf")
        with open(path, "rb") as f:
            assert f.read() == content
        os.remove(path)

    def test_save_creates_unique_names(self):
        p1 = save_upload_file(b"a", "same.pdf")
        p2 = save_upload_file(b"b", "same.pdf")
        assert p1 != p2
        os.remove(p1)
        os.remove(p2)


class TestCleanupUploadFile:
    """Test file cleanup utility."""

    def test_cleanup_existing_file(self):
        path = "/tmp/test_uploads/cleanup_test.txt"
        with open(path, "w") as f:
            f.write("temp")
        cleanup_upload_file(path)
        assert not os.path.exists(path)

    def test_cleanup_nonexistent_file(self):
        # Should not raise
        cleanup_upload_file("/tmp/nonexistent_file_xyz.txt")


class TestIngestDocument:
    """Test the ingestion pipeline with mocked LangChain components."""

    @patch("services.ingestion.Chroma")
    @patch("services.ingestion.OpenAIEmbeddings")
    @patch("services.ingestion.PyPDFLoader")
    def test_ingest_document_success(self, mock_loader_cls, mock_embeddings_cls, mock_chroma_cls):
        from services.ingestion import ingest_document

        # Mock PDF loader
        mock_doc = MagicMock()
        mock_doc.page_content = "Hello World test content " * 50
        mock_doc.metadata = {"page": 0, "source": "test.pdf"}
        mock_loader = MagicMock()
        mock_loader.load.return_value = [mock_doc]
        mock_loader_cls.return_value = mock_loader

        # Mock embeddings
        mock_embeddings_cls.return_value = MagicMock()

        # Mock ChromaDB
        mock_chroma_cls.from_documents.return_value = MagicMock()

        # Create a temp file to simulate upload
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as f:
            f.write(b"fake pdf")
            temp_path = f.name

        try:
            result = ingest_document(temp_path, "test.pdf")
            assert result["filename"] == "test.pdf"
            assert "doc_id" in result
            assert result["total_chunks"] > 0
            assert "collection_name" in result
            mock_chroma_cls.from_documents.assert_called_once()
        finally:
            if os.path.exists(temp_path):
                os.remove(temp_path)

    @patch("services.ingestion.PyPDFLoader")
    def test_ingest_empty_document_raises(self, mock_loader_cls):
        from services.ingestion import ingest_document

        mock_loader = MagicMock()
        mock_loader.load.return_value = []
        mock_loader_cls.return_value = mock_loader

        with pytest.raises(ValueError, match="Could not extract any text"):
            ingest_document("/tmp/fake.pdf", "empty.pdf")
