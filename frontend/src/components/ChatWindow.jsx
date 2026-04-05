import { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

/**
 * ChatWindow — Scrollable message container with auto-scroll.
 */
export default function ChatWindow({ messages, loading, onViewSources }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current && typeof bottomRef.current.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-1">
        {messages.length === 0 && !loading && (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-beige-100 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-beige-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg font-medium">Start a conversation</p>
            <p className="text-gray-400 text-sm mt-1">Ask a question about your document</p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            onViewSources={
              msg.role === 'assistant' && msg.sources?.length > 0
                ? () => onViewSources(msg.sources)
                : null
            }
          />
        ))}

        {loading && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
