import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import ChatWindow from '../components/ChatWindow';
import SourcePanel from '../components/SourcePanel';
import { sendMessage } from '../services/api';

/**
 * ChatPage — ChatGPT-like conversation interface with AI theme.
 */
export default function ChatPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { docId, sessionId, filename, totalChunks } = location.state || {};

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeSources, setActiveSources] = useState([]);
  const [showSources, setShowSources] = useState(false);
  const inputRef = useRef(null);

  // Redirect if no document loaded
  useEffect(() => {
    if (!docId) {
      navigate('/', { replace: true });
    }
  }, [docId, navigate]);

  // Auto-focus input
  useEffect(() => {
    inputRef.current?.focus();
  }, [loading]);

  // Add welcome message
  useEffect(() => {
    if (filename) {
      setMessages([
        {
          id: uuidv4(),
          role: 'assistant',
          content: `Hello! I've processed **${filename}** (${totalChunks} chunks). Ask me anything about this document! 🧠`,
          sources: [],
        },
      ]);
    }
  }, [filename, totalChunks]);

  const handleSend = async () => {
    const question = input.trim();
    if (!question || loading) return;

    const userMsg = {
      id: uuidv4(),
      role: 'user',
      content: question,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setShowSources(false);

    try {
      const result = await sendMessage(question, sessionId, docId);

      const aiMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: result.answer,
        sources: result.sources || [],
      };

      setMessages((prev) => [...prev, aiMsg]);

      if (result.sources?.length > 0) {
        setActiveSources(result.sources);
      }
    } catch (err) {
      const errorMsg = {
        id: uuidv4(),
        role: 'assistant',
        content:
          'Sorry, I encountered an error while processing your question. Please try again.',
        isError: true,
        sources: [],
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewDocument = () => {
    navigate('/');
  };

  const handleViewSources = (sources) => {
    setActiveSources(sources);
    setShowSources(true);
  };

  if (!docId) return null;

  return (
    <div className="h-screen flex flex-col bg-cream">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-warmgray/50 bg-white/60 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-beige-400 to-beige-500 flex items-center justify-center shadow-sm">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-gray-800">Chat with Documents</h1>
            <p className="text-xs text-gray-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
              {filename} • {totalChunks} chunks indexed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeSources.length > 0 && (
            <button
              onClick={() => setShowSources(!showSources)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-beige-100 text-beige-500 hover:bg-beige-200 transition-all duration-200 cursor-pointer"
            >
              📎 Sources ({activeSources.length})
            </button>
          )}
          <button
            onClick={handleNewDocument}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200 cursor-pointer"
          >
            + New Document
          </button>
        </div>
      </header>

      {/* Main Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Area */}
        <div className={`flex-1 flex flex-col transition-all duration-300 ${showSources ? 'mr-0' : ''}`}>
          {/* Messages */}
          <ChatWindow
            messages={messages}
            loading={loading}
            onViewSources={handleViewSources}
          />

          {/* Input Bar */}
          <div className="border-t border-warmgray/30 bg-white/60 backdrop-blur-sm px-4 py-4">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-end gap-3 bg-white rounded-2xl border border-warmgray/50 shadow-sm hover:shadow-md transition-shadow duration-300 px-4 py-3">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything about your document..."
                  disabled={loading}
                  rows={1}
                  className="flex-1 resize-none bg-transparent text-gray-800 placeholder-gray-400 text-sm leading-relaxed focus:outline-none max-h-32 min-h-[24px]"
                  style={{
                    height: 'auto',
                    overflowY: input.split('\n').length > 4 ? 'auto' : 'hidden',
                  }}
                  onInput={(e) => {
                    e.target.style.height = 'auto';
                    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
                  }}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className={`
                    flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center
                    transition-all duration-300 cursor-pointer
                    ${input.trim() && !loading
                      ? 'bg-gradient-to-r from-beige-400 to-beige-500 text-white shadow-sm hover:shadow-md hover:scale-105'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }
                  `}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19V5m0 0l-7 7m7-7l7 7" />
                  </svg>
                </button>
              </div>
              <p className="text-center text-xs text-gray-400 mt-2">
                AI responses are based on your document content. Press Enter to send.
              </p>
            </div>
          </div>
        </div>

        {/* Source Panel (slide-in) */}
        {showSources && (
          <SourcePanel
            sources={activeSources}
            onClose={() => setShowSources(false)}
          />
        )}
      </div>
    </div>
  );
}
