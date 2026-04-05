import os
from fastapi import APIRouter, UploadFile, File, HTTPException

from models.schemas import UploadResponse
from services.ingestion import ingest_document, save_upload_file, cleanup_upload_file

router = APIRouter()

MAX_FILE_SIZE_MB = int(os.getenv("MAX_FILE_SIZE_MB", 20))
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024


@router.post("/upload", response_model=UploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """
    Accepts a PDF file, runs the full ingestion pipeline:
    load → chunk → embed → store in ChromaDB.
    Returns doc_id to be used for subsequent chat requests.
    """
    # Validate file type
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    # Read file bytes
    file_bytes = await file.read()

    # Validate file size
    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum allowed size is {MAX_FILE_SIZE_MB}MB.",
        )

    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Save to disk temporarily
    file_path = save_upload_file(file_bytes, file.filename)

    try:
        result = ingest_document(file_path, file.filename)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ingestion failed: {str(e)}")
    finally:
        cleanup_upload_file(file_path)

    return UploadResponse(
        status="ready",
        doc_id=result["doc_id"],
        filename=result["filename"],
        total_chunks=result["total_chunks"],
        message=f"Document processed successfully into {result['total_chunks']} chunks.",
    )
