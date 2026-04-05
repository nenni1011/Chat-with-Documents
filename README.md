# 📄 Chat with Documents

> **AI-Powered Document Q&A** — Upload a PDF, ask questions, get intelligent answers grounded in your document.

Built with **LangChain** · **OpenAI** · **ChromaDB** · **FastAPI** · **React** · **Tailwind CSS**

---

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Setup from Scratch](#-setup-from-scratch)
  - [1. Clone & Enter Project](#1-clone--enter-project)
  - [2. Configure Environment Variables](#2-configure-environment-variables)
  - [3. Setup Backend (Python + Virtual Environment)](#3-setup-backend-python--virtual-environment)
  - [4. Setup Frontend (React)](#4-setup-frontend-react)
- [Running the Application](#-running-the-application)
- [Running Tests](#-running-tests)
- [Environment Variables Reference](#-environment-variables-reference)
- [API Endpoints](#-api-endpoints)
- [Tech Stack](#-tech-stack)
- [How It Works](#-how-it-works)

---

## ✨ Features

- **📤 Drag & Drop PDF Upload** — Beautiful upload UI with progress tracking
- **🧠 AI-Powered Chunking & Embedding** — Documents split intelligently and embedded with OpenAI
- **💾 Vector Storage** — ChromaDB persists embeddings locally for fast retrieval
- **💬 ChatGPT-Like Chat Interface** — Natural conversation with your document
- **📎 Source Citations** — Every answer shows which chunks were used
- **🎨 Minimal AI-Themed UI** — Beige/white/cream palette with smooth animations
- **⚡ Typing Indicator** — AI "thinking" animation while generating answers
- **🔒 Secure** — API keys never exposed to frontend

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│              FRONTEND (React + Vite + Tailwind)         │
│   [Upload Page]  ──►  [Processing]  ──►  [Chat Page]   │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP REST API
                           ▼
┌─────────────────────────────────────────────────────────┐
│              BACKEND (FastAPI + LangChain)               │
│   POST /upload  ──► Ingestion Pipeline                   │
│   POST /chat    ──► RAG Retrieval Pipeline               │
└─────────┬──────────────────────────────┬────────────────┘
          │                              │
          ▼                              ▼
   ┌──────────────┐           ┌───────────────────┐
   │   ChromaDB    │           │    OpenAI API      │
   │ (Vector Store)│           │  · Embeddings      │
   │  Local Disk   │           │  · GPT Chat Model  │
   └──────────────┘           └───────────────────┘
```

---

## 📁 Project Structure

```
Chat with Documents/
│
├── .env                         ← 🔑 CENTRALIZED config (edit ONLY this file)
├── .env.example                 ← Template for .env
├── .gitignore
├── README.md                    ← This file
├── APPROACH.md                  ← Project planning document
│
├── backend/
│   ├── main.py                  ← FastAPI app entry point
│   ├── requirements.txt         ← Python dependencies
│   ├── pytest.ini               ← Test configuration
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── upload.py            ← POST /upload endpoint
│   │   └── chat.py              ← POST /chat endpoint
│   ├── services/
│   │   ├── __init__.py
│   │   ├── ingestion.py         ← PDF loading, chunking, embedding, ChromaDB
│   │   ├── retrieval.py         ← RAG chain, similarity search, LLM answers
│   │   └── session_manager.py   ← Session tracking
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py           ← Pydantic request/response models
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py          ← Shared fixtures
│   │   ├── test_api.py          ← API endpoint tests
│   │   ├── test_ingestion.py    ← Ingestion pipeline tests
│   │   ├── test_retrieval.py    ← Retrieval pipeline tests
│   │   ├── test_schemas.py      ← Schema validation tests
│   │   └── test_session_manager.py ← Session manager tests
│   ├── chroma_store/            ← ChromaDB data (auto-created, gitignored)
│   └── uploads/                 ← Temp upload dir (auto-created, gitignored)
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── public/
│   │   └── vite.svg
│   └── src/
│       ├── main.jsx             ← React entry point
│       ├── App.jsx              ← Router setup
│       ├── index.css            ← Tailwind + custom AI animations
│       ├── pages/
│       │   ├── UploadPage.jsx   ← PDF upload with drag & drop
│       │   └── ChatPage.jsx     ← Chat interface
│       ├── components/
│       │   ├── FileUploader.jsx ← Drag & drop zone
│       │   ├── ChatWindow.jsx   ← Message container with auto-scroll
│       │   ├── MessageBubble.jsx← User/AI message styling + markdown
│       │   ├── TypingIndicator.jsx ← AI thinking animation
│       │   ├── SourcePanel.jsx  ← Slide-in source citations panel
│       │   └── LoadingSpinner.jsx ← AI-themed spinner
│       ├── services/
│       │   └── api.js           ← Axios API client
│       └── test/
│           ├── setup.js
│           ├── App.test.jsx
│           ├── UploadPage.test.jsx
│           ├── ChatWindow.test.jsx
│           ├── MessageBubble.test.jsx
│           ├── FileUploader.test.jsx
│           ├── SourcePanel.test.jsx
│           ├── TypingIndicator.test.jsx
│           └── LoadingSpinner.test.jsx
│
└── venv/                        ← Python virtual environment (gitignored)
```

---

## 📋 Prerequisites

Before starting, make sure you have:

| Requirement | Version | Check Command |
|---|---|---|
| **Python** | 3.9+ | `python3 --version` |
| **Node.js** | 18+ | `node --version` |
| **npm** | 9+ | `npm --version` |
| **OpenAI API Key** | — | Get one at [platform.openai.com](https://platform.openai.com/api-keys) |

---

## 🚀 Setup from Scratch

### 1. Clone & Enter Project

```bash
cd "Chat with Documents"
```

### 2. Configure Environment Variables

The project uses a **single centralized `.env` file** at the project root. All backend and frontend settings are managed here.

```bash
# Copy the template
cp .env.example .env

# Edit and add your OpenAI API key
nano .env    # or use any editor
```

**⚠️ IMPORTANT:** Set your real `OPENAI_API_KEY` in the `.env` file:

```dotenv
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
```

> 💡 **All configuration lives in this one `.env` file.** Need to change the chunk size? The model? The port? Just edit `.env` — no need to touch any code.

### 3. Setup Backend (Python + Virtual Environment)

```bash
# Create a virtual environment (isolates this project's packages)
python3 -m venv venv

# Activate the virtual environment
source venv/bin/activate       # macOS / Linux
# venv\Scripts\activate        # Windows

# Install Python dependencies
pip install -r backend/requirements.txt
```

> 🔒 **Why virtual environment?** Each project gets its own isolated Python packages, so dependencies from different projects never conflict. Always activate it before working on this project.

### 4. Setup Frontend (React)

```bash
# Install Node.js dependencies
cd frontend
npm install
cd ..
```

---

## ▶️ Running the Application

You need **two terminals** — one for the backend, one for the frontend.

### Terminal 1 — Start Backend

```bash
# From the project root
source venv/bin/activate
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Started reloader process
```

Verify at: [http://localhost:8000/docs](http://localhost:8000/docs) (Swagger UI)

### Terminal 2 — Start Frontend

```bash
# From the project root
cd frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in 300ms

  ➜  Local:   http://localhost:5173/
```

### Open the App

Navigate to **[http://localhost:5173](http://localhost:5173)** in your browser.

**Usage Flow:**
1. 📤 Drag & drop a PDF file (or click to browse)
2. ⏳ Wait for processing (chunking + embedding)
3. 💬 Start chatting — ask anything about your document!
4. 📎 Click "Sources" to see which document chunks were used

---

## 🧪 Running Tests

### Backend Tests (36 tests)

```bash
# From project root, activate venv first
source venv/bin/activate
cd backend
python -m pytest tests/ -v
```

### Frontend Tests (33 tests)

```bash
cd frontend
npm test
```

### Run All Tests at Once

```bash
# From project root
source venv/bin/activate && cd backend && python -m pytest tests/ -v && cd ../frontend && npm test
```

**Expected output:** ✅ 36 backend tests passed, ✅ 33 frontend tests passed = **69 total tests**

---

## 🔧 Environment Variables Reference

All variables are configured in the root `.env` file:

| Variable | Default | Description |
|---|---|---|
| `OPENAI_API_KEY` | — | **Required.** Your OpenAI API key |
| `EMBEDDING_MODEL` | `text-embedding-ada-002` | OpenAI embedding model |
| `CHAT_MODEL` | `gpt-3.5-turbo` | OpenAI chat model (use `gpt-4o` for better quality) |
| `BACKEND_HOST` | `0.0.0.0` | Backend server host |
| `BACKEND_PORT` | `8000` | Backend server port |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Backend URL for the frontend |
| `CHROMA_PERSIST_DIR` | `./backend/chroma_store` | ChromaDB storage location |
| `UPLOAD_DIR` | `./backend/uploads` | Temporary upload directory |
| `MAX_FILE_SIZE_MB` | `20` | Maximum upload file size |
| `CHUNK_SIZE` | `1000` | Text chunk size (characters) |
| `CHUNK_OVERLAP` | `200` | Overlap between chunks |
| `TOP_K_RESULTS` | `5` | Number of chunks retrieved per query |

> 💡 **Tip:** For better answer quality, change `CHAT_MODEL=gpt-4o`. For faster/cheaper responses during development, keep `gpt-3.5-turbo`.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/health` | Health status |
| `POST` | `/upload` | Upload PDF → returns `doc_id` |
| `POST` | `/chat` | Send question → returns AI answer + sources |
| `DELETE` | `/chat/{session_id}` | Clear session memory |

**Interactive API docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| FastAPI | REST API server |
| LangChain | LLM orchestration framework |
| OpenAI | Embeddings + Chat completion |
| ChromaDB | Vector database |
| PyPDF | PDF text extraction |
| Pydantic | Data validation |
| pytest | Unit testing |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| Vite | Build tool & dev server |
| Tailwind CSS | Utility-first styling |
| React Router | Page navigation |
| Axios | HTTP client |
| react-dropzone | File drag & drop |
| react-markdown | Markdown rendering in chat |
| Vitest | Unit testing |

---

## 🧠 How It Works

### Document Ingestion (Upload Phase)
```
PDF Upload → PyPDFLoader → RecursiveCharacterTextSplitter → OpenAIEmbeddings → ChromaDB
```

1. User uploads a PDF via the frontend
2. FastAPI saves it temporarily and passes to LangChain
3. `PyPDFLoader` extracts text from all pages
4. `RecursiveCharacterTextSplitter` breaks text into overlapping chunks (1000 chars, 200 overlap)
5. `OpenAIEmbeddings` creates vector representations of each chunk
6. `Chroma.from_documents()` stores vectors in a persistent ChromaDB collection
7. Returns `doc_id` to the frontend for subsequent chat

### Question Answering (Chat Phase)
```
Question → ChromaDB similarity_search → Top-K chunks → ConversationalRetrievalChain → GPT → Answer
```

1. User sends a question from the chat UI
2. ChromaDB finds the 5 most semantically similar chunks
3. `ConversationalRetrievalChain` combines chunks + chat history into a prompt
4. OpenAI GPT generates an answer grounded in the document
5. Answer + source citations returned to the frontend

---

## 🛑 Troubleshooting

| Issue | Solution |
|---|---|
| `OPENAI_API_KEY` error | Make sure your `.env` file has a valid key |
| Backend won't start | Ensure you activated the venv: `source venv/bin/activate` |
| Frontend can't reach backend | Check `VITE_API_BASE_URL` in `.env` matches backend URL |
| Upload fails | Check file is a valid PDF and under 20MB |
| Empty answers | The PDF might have image-only pages (not extractable text) |

---

## 📝 License

This project is for educational purposes as part of the LangChain Tutorial series.
