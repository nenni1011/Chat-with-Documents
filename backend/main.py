import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load centralized .env from project root
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")

from routers import upload, chat

app = FastAPI(
    title="Chat with Documents API",
    description="LangChain-powered RAG API for chatting with PDF documents.",
    version="1.0.0",
)

FRONTEND_URL = os.getenv("VITE_API_BASE_URL", "http://localhost:5173")
# Derive frontend origin from the configured URL
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(upload.router, tags=["Upload"])
app.include_router(chat.router, tags=["Chat"])


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "Chat with Documents API is running."}


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}
