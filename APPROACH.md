# 📄 Chat with Documents — Project Approach Document

> **Stack:** LangChain · OpenAI · ChromaDB · Python (FastAPI) · React (Frontend)
> **Date:** April 5, 2026
> **Author:** Project Planning Phase

---

## 1. 🎯 Project Overview

**Chat with Documents** is an AI-powered application that allows users to upload one or more PDF documents and interactively ask natural-language questions about the content. The system leverages:

- **LangChain** — orchestration framework for chaining LLM operations
- **OpenAI Embeddings** (`text-embedding-ada-002`) — to convert text chunks into vector representations
- **ChromaDB** — as a local vector store to persist and retrieve relevant chunks
- **OpenAI GPT (LLM)** — to generate accurate, context-aware answers from retrieved chunks
- **React** — for a clean, ChatGPT-like conversational frontend
- **FastAPI** — as the backend API server bridging the frontend and the LangChain pipeline

---

## 2. 🗺️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                             │
│                                                                     │
│   [Upload PDF Page]  ──────►  [Processing Screen]  ──────►  [Chat] │
└───────────────────────────────────┬─────────────────────────────────┘
                                    │ HTTP (REST / Multipart)
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        BACKEND (FastAPI)                            │
│                                                                     │
│  POST /upload  ──► Document Ingestion Pipeline                      │
│  POST /chat    ──► RAG Query Pipeline                               │
└──────┬────────────────────────────────────────────────┬─────────────┘
       │                                                │
       ▼                                                ▼
┌─────────────────┐                        ┌───────────────────────┐
│ LangChain        │                        │  OpenAI API            │
│ Ingestion Chain  │                        │  · Embeddings          │
│ · PDF Loader     │                        │  · GPT-4o / GPT-3.5   │
│ · Text Splitter  │                        └───────────────────────┘
│ · Embedder       │
│ · ChromaDB Store │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   ChromaDB       │
│  (Vector Store)  │
│  Persisted on    │
│  disk locally    │
└─────────────────┘
```

---

## 3. 🔄 Application Flow — Step by Step

### Phase 1 — Document Upload & Ingestion

```
User selects PDF(s)
        │
        ▼
Frontend sends multipart/form-data to POST /upload
        │
        ▼
FastAPI receives file → saves temporarily to /tmp
        │
        ▼
LangChain: PyPDFLoader / PDFMinerLoader loads the document
        │
        ▼
RecursiveCharacterTextSplitter splits into chunks
  · chunk_size    = 1000 characters
  · chunk_overlap = 200 characters
        │
        ▼
OpenAIEmbeddings encodes each chunk → dense vector
        │
        ▼
Chroma.from_documents() stores vectors + metadata in ChromaDB
  · metadata includes: source filename, page number, chunk index
        │
        ▼
Backend returns { status: "ready", doc_id: "uuid" } to frontend
        │
        ▼
Frontend navigates user to the Chat Interface
```

---

### Phase 2 — Conversational Q&A (RAG Pipeline)

```
User types a question in the chat box
        │
        ▼
Frontend sends POST /chat  { question, session_id, doc_id }
        │
        ▼
FastAPI receives question
        │
        ▼
LangChain: Chroma.similarity_search(question, k=5)
  → retrieves top-5 most relevant chunks
        │
        ▼
ConversationalRetrievalChain (or RetrievalQA)
  · Combines retrieved context + chat history
  · Sends prompt to OpenAI GPT model
        │
        ▼
GPT generates an answer grounded in the document
        │
        ▼
FastAPI returns { answer, source_chunks } to frontend
        │
        ▼
Frontend renders the answer in the chat window
  · Shows source references (page numbers, filenames)
```

---

## 4. 📁 Proposed Project Structure

```
chat-with-documents/
│
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── routers/
│   │   ├── upload.py            # POST /upload endpoint
│   │   └── chat.py              # POST /chat endpoint
│   ├── services/
│   │   ├── ingestion.py         # PDF loading, chunking, embedding, ChromaDB storage
│   │   ├── retrieval.py         # RAG chain, similarity search, answer generation
│   │   └── session_manager.py   # Manages per-session chat history
│   ├── models/
│   │   └── schemas.py           # Pydantic request/response models
│   ├── chroma_store/            # ChromaDB persisted vector data (gitignored)
│   ├── .env                     # OPENAI_API_KEY and config (gitignored)
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── UploadPage.jsx   # Drag & drop PDF upload UI
│   │   │   └── ChatPage.jsx     # ChatGPT-like conversation UI
│   │   ├── components/
│   │   │   ├── FileUploader.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   └── SourcePanel.jsx  # Shows source chunks used in the answer
│   │   ├── services/
│   │   │   └── api.js           # Axios calls to backend
│   │   └── App.jsx
│   ├── package.json
│   └── .env                     # REACT_APP_API_URL
│
├── APPROACH.md                  # This document
└── README.md
```

---

## 5. 🛠️ Technology Stack & Libraries

### Backend

| Library | Purpose |
|---|---|
| `fastapi` | REST API framework |
| `uvicorn` | ASGI server |
| `langchain` | LLM orchestration |
| `langchain-openai` | OpenAI LLM + Embeddings integration |
| `langchain-community` | PDF loaders, ChromaDB vectorstore |
| `chromadb` | Local vector database |
| `pypdf` / `pdfminer.six` | PDF text extraction |
| `python-multipart` | File upload handling in FastAPI |
| `python-dotenv` | Load environment variables |
| `tiktoken` | Token counting for chunk validation |

### Frontend

| Library | Purpose |
|---|---|
| `react` | UI framework |
| `react-router-dom` | Page routing (Upload → Chat) |
| `axios` | HTTP requests to FastAPI |
| `react-dropzone` | Drag & drop file upload |
| `tailwindcss` | Styling |
| `react-markdown` | Render markdown in chat responses |

---

## 6. 🔑 Key LangChain Components Used

```python
# 1. Document Loading
from langchain_community.document_loaders import PyPDFLoader

# 2. Text Splitting
from langchain.text_splitter import RecursiveCharacterTextSplitter

# 3. Embeddings
from langchain_openai import OpenAIEmbeddings

# 4. Vector Store
from langchain_community.vectorstores import Chroma

# 5. LLM
from langchain_openai import ChatOpenAI

# 6. RAG Chain with Memory
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferMemory
```

---

## 7. 🚀 Planned Enhancements (Beyond MVP)

### 🔹 Enhancement 1 — Multi-Document Support
- Allow users to upload multiple PDFs in a single session
- Each document gets metadata tags; user can ask questions across all docs or filter by document

### 🔹 Enhancement 2 — Source Citations in Answers
- Display the exact page number and a snippet of the chunk used to generate the answer
- Helps users verify and trust the AI response

### 🔹 Enhancement 3 — Streaming Responses
- Use OpenAI streaming API + Server-Sent Events (SSE) to stream tokens word-by-word
- Gives a real-time ChatGPT-like experience

### 🔹 Enhancement 4 — Persistent Sessions & Chat History
- Save conversation history per session using a unique `session_id`
- Users can come back and continue previous conversations

### 🔹 Enhancement 5 — Document Management Dashboard
- List all uploaded documents
- Delete a document and its associated vectors from ChromaDB
- View document metadata (pages, chunks, upload date)

### 🔹 Enhancement 6 — User Authentication
- Add simple JWT-based login/signup
- Each user has their own isolated ChromaDB collection

### 🔹 Enhancement 7 — Support More File Types
- Extend beyond PDFs to support `.docx`, `.txt`, `.csv`, `.pptx`
- Use appropriate LangChain loaders for each type

### 🔹 Enhancement 8 — Hybrid Search (BM25 + Vector)
- Combine keyword-based BM25 search with semantic vector search
- Improves retrieval accuracy for specific terms, names, or numbers in documents

### 🔹 Enhancement 9 — Reranking
- Use a cross-encoder reranker (e.g., Cohere Rerank) on top of the initial vector retrieval
- Returns more relevant chunks to the LLM for better answers

### 🔹 Enhancement 10 — Evaluation & Feedback Loop
- Add thumbs up/down feedback buttons on answers
- Log poor answers for review and fine-tuning the prompt

---

## 8. 🧩 MVP vs Full Product Scope

| Feature | MVP | Full Product |
|---|---|---|
| PDF Upload | ✅ | ✅ |
| Text Chunking + Embedding | ✅ | ✅ |
| ChromaDB Storage | ✅ | ✅ |
| Q&A on single document | ✅ | ✅ |
| Chat-style UI | ✅ | ✅ |
| Source citations | ❌ | ✅ |
| Multi-document support | ❌ | ✅ |
| Streaming responses | ❌ | ✅ |
| Persistent history | ❌ | ✅ |
| Auth / User accounts | ❌ | ✅ |
| Multiple file types | ❌ | ✅ |
| Hybrid search + Reranking | ❌ | ✅ |

---

## 9. 📋 Development Phases & Milestones

### 🏁 Phase 1 — Backend Core (Week 1)
- [ ] Set up FastAPI project structure
- [ ] Implement `/upload` endpoint with PDF ingestion pipeline
- [ ] Implement `/chat` endpoint with RAG retrieval chain
- [ ] Test with Postman / curl

### 🏁 Phase 2 — Frontend Core (Week 2)
- [ ] Set up React project with Tailwind
- [ ] Build UploadPage with drag-and-drop
- [ ] Build ChatPage with message bubbles
- [ ] Connect frontend to backend API

### 🏁 Phase 3 — Integration & Polish (Week 3)
- [ ] End-to-end testing
- [ ] Error handling (invalid files, API errors, empty answers)
- [ ] Loading states and progress indicators
- [ ] Source snippet display

### 🏁 Phase 4 — Enhancements (Week 4+)
- [ ] Streaming responses (SSE)
- [ ] Multi-document support
- [ ] Session persistence
- [ ] (Optional) Auth

---

## 10. ⚠️ Important Considerations

### Security
- Never expose `OPENAI_API_KEY` in the frontend — all API calls must go through the backend
- Sanitize uploaded filenames to prevent path traversal attacks
- Limit file size (e.g., max 20MB per upload)

### Cost Management
- `text-embedding-ada-002` is very cheap (~$0.0001 per 1K tokens), but large docs add up
- Use `gpt-3.5-turbo` for the chat LLM during development; switch to `gpt-4o` for production
- Cache embeddings in ChromaDB so the same document is never embedded twice

### Performance
- Use async endpoints in FastAPI for non-blocking I/O
- Run the embedding + ChromaDB ingestion in a background task for large files
- Keep `k=5` (top-5 chunks) to balance context quality vs. token usage

---

## 11. 🔗 Useful Resources

- [LangChain Docs](https://python.langchain.com/docs/get_started/introduction)
- [ChromaDB Docs](https://docs.trychroma.com/)
- [OpenAI Embeddings](https://platform.openai.com/docs/guides/embeddings)
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [ConversationalRetrievalChain](https://python.langchain.com/docs/use_cases/question_answering/chat_history)

---

*This document serves as the planning foundation. Development begins from Phase 1 once this approach is reviewed and approved.*
