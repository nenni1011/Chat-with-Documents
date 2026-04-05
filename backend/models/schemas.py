from pydantic import BaseModel
from typing import List, Optional


class UploadResponse(BaseModel):
    status: str
    doc_id: str
    filename: str
    total_chunks: int
    message: str


class ChatRequest(BaseModel):
    question: str
    session_id: str
    doc_id: str


class SourceChunk(BaseModel):
    content: str
    page: Optional[int] = None
    source: Optional[str] = None


class ChatResponse(BaseModel):
    answer: str
    session_id: str
    sources: List[SourceChunk] = []


class ErrorResponse(BaseModel):
    detail: str
