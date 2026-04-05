import os
import uuid
import shutil
from pathlib import Path

from langchain_community.document_loaders import PyPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import Chroma
from dotenv import load_dotenv

# Load centralized .env from project root
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(ROOT_DIR / ".env")

# Resolve paths relative to the project root (not cwd) so ingestion and
# retrieval always point to the same chroma_store regardless of where
# uvicorn is launched from.
_raw_chroma = os.getenv("CHROMA_PERSIST_DIR", "./backend/chroma_store")
_raw_upload = os.getenv("UPLOAD_DIR", "./backend/uploads")
CHROMA_PERSIST_DIR = str(ROOT_DIR / _raw_chroma.lstrip("./"))
UPLOAD_DIR = str(ROOT_DIR / _raw_upload.lstrip("./"))
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", 1000))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", 200))
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "text-embedding-ada-002")

# Ensure directories exist
Path(UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
Path(CHROMA_PERSIST_DIR).mkdir(parents=True, exist_ok=True)


def ingest_document(file_path: str, original_filename: str) -> dict:
    """
    Full ingestion pipeline:
    1. Load PDF
    2. Split into chunks
    3. Embed with OpenAI
    4. Store in ChromaDB
    Returns doc_id and chunk count.
    """
    doc_id = str(uuid.uuid4())

    # Step 1: Load PDF
    loader = PyPDFLoader(file_path)
    pages = loader.load()

    if not pages:
        raise ValueError(f"Could not extract any text from: {original_filename}")

    # Step 2: Split into chunks
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", " ", ""],
    )
    chunks = splitter.split_documents(pages)

    # Enrich metadata for each chunk
    for i, chunk in enumerate(chunks):
        chunk.metadata["doc_id"] = doc_id
        chunk.metadata["source_filename"] = original_filename
        chunk.metadata["chunk_index"] = i

    # Step 3 & 4: Embed and store in ChromaDB
    embeddings = OpenAIEmbeddings(model=EMBEDDING_MODEL)

    # Use doc_id as the ChromaDB collection name for isolation
    collection_name = f"doc_{doc_id.replace('-', '_')}"

    Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=CHROMA_PERSIST_DIR,
        collection_name=collection_name,
    )

    return {
        "doc_id": doc_id,
        "collection_name": collection_name,
        "total_chunks": len(chunks),
        "filename": original_filename,
    }


def save_upload_file(file_bytes: bytes, original_filename: str) -> str:
    """Save uploaded file to disk and return file path."""
    safe_name = f"{uuid.uuid4()}_{original_filename}"
    file_path = os.path.join(UPLOAD_DIR, safe_name)
    with open(file_path, "wb") as f:
        f.write(file_bytes)
    return file_path


def cleanup_upload_file(file_path: str):
    """Remove temporary upload file after ingestion."""
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
    except Exception:
        pass
