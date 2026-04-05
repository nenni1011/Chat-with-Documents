"""
Tests for the retrieval service — uses mocks to avoid real OpenAI/Chroma calls.
"""

import os
import sys
from pathlib import Path
from unittest.mock import patch, MagicMock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

os.environ["OPENAI_API_KEY"] = "sk-test-fake"
os.environ["CHROMA_PERSIST_DIR"] = "/tmp/test_chroma"

from services.retrieval import clear_session, _session_chains


class TestClearSession:
    """Test session clearing."""

    def setup_method(self):
        _session_chains.clear()

    def test_clear_existing_session(self):
        _session_chains["test-sess"] = MagicMock()
        clear_session("test-sess")
        assert "test-sess" not in _session_chains

    def test_clear_nonexistent_session(self):
        # Should not raise
        clear_session("ghost-session")


class TestAskQuestion:
    """Test the ask_question function with mocked chain."""

    def setup_method(self):
        _session_chains.clear()

    @patch("services.retrieval._build_chain")
    def test_ask_question_returns_answer_and_sources(self, mock_build):
        from services.retrieval import ask_question

        mock_doc = MagicMock()
        mock_doc.page_content = "This is relevant content from the document."
        mock_doc.metadata = {"page": 3, "source_filename": "test.pdf"}

        mock_chain = MagicMock()
        mock_chain.invoke.return_value = {
            "answer": "The document says hello.",
            "source_documents": [mock_doc],
        }
        mock_build.return_value = mock_chain

        result = ask_question("sess-1", "doc-1", "What does it say?")
        assert result["answer"] == "The document says hello."
        assert len(result["sources"]) == 1
        assert result["sources"][0]["page"] == 3

    @patch("services.retrieval._build_chain")
    def test_ask_question_deduplicates_sources(self, mock_build):
        from services.retrieval import ask_question

        mock_doc = MagicMock()
        mock_doc.page_content = "Duplicate content " * 20
        mock_doc.metadata = {"page": 1, "source_filename": "dup.pdf"}

        mock_chain = MagicMock()
        mock_chain.invoke.return_value = {
            "answer": "Answer",
            "source_documents": [mock_doc, mock_doc, mock_doc],
        }
        mock_build.return_value = mock_chain

        result = ask_question("sess-dedup", "doc-dup", "Question?")
        # Should have only 1 unique source
        assert len(result["sources"]) == 1

    @patch("services.retrieval._build_chain")
    def test_ask_question_reuses_chain(self, mock_build):
        from services.retrieval import ask_question, _session_chains

        mock_chain = MagicMock()
        mock_chain.invoke.return_value = {"answer": "A", "source_documents": []}
        mock_build.return_value = mock_chain

        ask_question("sess-reuse", "doc-1", "Q1")
        ask_question("sess-reuse", "doc-1", "Q2")

        # Should only build once for the same session
        mock_build.assert_called_once()
