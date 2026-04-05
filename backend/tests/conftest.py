"""
Shared test fixtures for backend tests.
"""

import os
import sys
import pytest
from pathlib import Path
from unittest.mock import MagicMock

# Ensure backend is in the path
BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

# Set env vars before any imports that read them
os.environ["OPENAI_API_KEY"] = "sk-test-fake-key-for-unit-tests"
os.environ["CHROMA_PERSIST_DIR"] = "/tmp/test_chroma_store"
os.environ["UPLOAD_DIR"] = "/tmp/test_uploads"
os.environ["CHUNK_SIZE"] = "500"
os.environ["CHUNK_OVERLAP"] = "50"
os.environ["EMBEDDING_MODEL"] = "text-embedding-ada-002"
os.environ["CHAT_MODEL"] = "gpt-3.5-turbo"
os.environ["TOP_K_RESULTS"] = "3"
os.environ["MAX_FILE_SIZE_MB"] = "20"


@pytest.fixture
def sample_pdf_bytes():
    """Create a minimal valid PDF in memory for testing uploads."""
    # Minimal valid PDF (1 page, contains 'Hello World')
    pdf_content = b"""%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792]
   /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 44 >>
stream
BT /F1 12 Tf 100 700 Td (Hello World) Tj ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000266 00000 n 
0000000360 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
441
%%EOF"""
    return pdf_content
