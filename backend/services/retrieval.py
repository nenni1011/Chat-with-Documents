import os
from pathlib import Path
from typing import Dict

from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import Chroma
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferMemory
from langchain.prompts import PromptTemplate
from dotenv import load_dotenv

# Load centralized .env from project root
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(ROOT_DIR / ".env")

# Resolve CHROMA_PERSIST_DIR relative to the project root (not cwd)
_raw_chroma = os.getenv("CHROMA_PERSIST_DIR", "./backend/chroma_store")
CHROMA_PERSIST_DIR = str(ROOT_DIR / _raw_chroma.lstrip("./"))

EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "text-embedding-ada-002")
CHAT_MODEL = os.getenv("CHAT_MODEL", "gpt-3.5-turbo")
TOP_K_RESULTS = int(os.getenv("TOP_K_RESULTS", 5))

# In-memory session store: { session_id: ConversationalRetrievalChain }
_session_chains: Dict[str, ConversationalRetrievalChain] = {}

# ---------------------------------------------------------------------------
# Custom QA prompt — forces the LLM to answer strictly from the context.
# Without this, GPT will fall back to "I don't know" when the default
# prompt doesn't make the context prominent enough.
# ---------------------------------------------------------------------------
_QA_PROMPT_TEMPLATE = """You are an intelligent assistant that answers questions
strictly based on the provided document context below.

Instructions:
- Read the context carefully and extract the relevant information.
- If the answer is explicitly stated in the context, provide it clearly.
- If the answer can be inferred from the context, provide your best inference and say so.
- Only say "I don't know" if the context contains absolutely no relevant information.
- Keep your answer concise and factual.
- Do NOT make up information not present in the context.

Context from the document:
{context}

Question: {question}

Answer:"""

QA_PROMPT = PromptTemplate(
    template=_QA_PROMPT_TEMPLATE,
    input_variables=["context", "question"],
)


def _build_chain(collection_name: str) -> ConversationalRetrievalChain:
    """Build a ConversationalRetrievalChain for a given ChromaDB collection."""
    embeddings = OpenAIEmbeddings(model=EMBEDDING_MODEL)

    vectorstore = Chroma(
        collection_name=collection_name,
        embedding_function=embeddings,
        persist_directory=CHROMA_PERSIST_DIR,
    )

    retriever = vectorstore.as_retriever(
        search_type="similarity",
        search_kwargs={"k": TOP_K_RESULTS},
    )

    memory = ConversationBufferMemory(
        memory_key="chat_history",
        return_messages=True,
        output_key="answer",
    )

    llm = ChatOpenAI(
        model=CHAT_MODEL,
        temperature=0,
    )

    chain = ConversationalRetrievalChain.from_llm(
        llm=llm,
        retriever=retriever,
        memory=memory,
        return_source_documents=True,
        output_key="answer",
        combine_docs_chain_kwargs={"prompt": QA_PROMPT},
    )

    return chain


def get_or_create_chain(session_id: str, doc_id: str) -> ConversationalRetrievalChain:
    """Return an existing chain for the session or create a new one."""
    if session_id not in _session_chains:
        collection_name = f"doc_{doc_id.replace('-', '_')}"
        _session_chains[session_id] = _build_chain(collection_name)
    return _session_chains[session_id]


def ask_question(session_id: str, doc_id: str, question: str) -> dict:
    """
    Run the RAG pipeline:
    1. Retrieve relevant chunks from ChromaDB
    2. Pass to LLM with conversation history
    3. Return answer + source chunks
    """
    chain = get_or_create_chain(session_id, doc_id)

    result = chain.invoke({"question": question})

    answer = result.get("answer", "I could not find an answer in the document.")
    source_docs = result.get("source_documents", [])

    sources = []
    seen_contents = set()
    for doc in source_docs:
        # Deduplicate sources
        snippet = doc.page_content[:300]
        if snippet not in seen_contents:
            seen_contents.add(snippet)
            sources.append(
                {
                    "content": snippet,
                    "page": doc.metadata.get("page", None),
                    "source": doc.metadata.get("source_filename", doc.metadata.get("source", "")),
                }
            )

    return {
        "answer": answer,
        "sources": sources,
    }


def clear_session(session_id: str):
    """Remove a session's chain and memory from the in-memory store."""
    if session_id in _session_chains:
        del _session_chains[session_id]
