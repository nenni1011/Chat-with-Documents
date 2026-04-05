from fastapi import APIRouter, HTTPException

from models.schemas import ChatRequest, ChatResponse, SourceChunk
from services.retrieval import ask_question, clear_session

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Accepts a question + session_id + doc_id.
    Runs the RAG pipeline and returns an answer with source citations.
    """
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    if not request.doc_id.strip():
        raise HTTPException(status_code=400, detail="doc_id is required.")

    try:
        result = ask_question(
            session_id=request.session_id,
            doc_id=request.doc_id,
            question=request.question,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat pipeline failed: {str(e)}")

    sources = [
        SourceChunk(
            content=s["content"],
            page=s.get("page"),
            source=s.get("source"),
        )
        for s in result.get("sources", [])
    ]

    return ChatResponse(
        answer=result["answer"],
        session_id=request.session_id,
        sources=sources,
    )


@router.delete("/chat/{session_id}")
async def end_session(session_id: str):
    """Clear a session's conversation memory."""
    clear_session(session_id)
    return {"status": "cleared", "session_id": session_id}
