/**
 * TypingIndicator — AI "thinking" animation with bouncing dots.
 */
export default function TypingIndicator() {
  return (
    <div className="flex gap-3 py-3 message-appear">
      {/* AI Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-beige-400 to-beige-500 flex items-center justify-center shadow-sm animate-pulse-slow">
        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      </div>

      {/* Typing Bubble */}
      <div className="bg-white shadow-sm border border-warmgray/30 rounded-2xl rounded-bl-md px-5 py-4">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
          </div>
          <span className="text-xs text-gray-400 ml-1">AI is thinking...</span>
        </div>
      </div>
    </div>
  );
}
