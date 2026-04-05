/**
 * SourcePanel — Slide-in panel showing source chunks used in the answer.
 */
export default function SourcePanel({ sources, onClose }) {
  return (
    <div className="w-80 border-l border-warmgray/30 bg-white/80 backdrop-blur-sm flex flex-col animate-slide-up overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-warmgray/30">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">Source References</h3>
          <p className="text-xs text-gray-400">{sources.length} chunks used</p>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors duration-200 cursor-pointer"
        >
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Source Cards */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sources.map((source, index) => (
          <div
            key={index}
            className="p-3 rounded-xl bg-beige-50/80 border border-beige-200/50 hover:border-beige-300 hover:shadow-sm transition-all duration-200 group"
          >
            {/* Source Header */}
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-5 rounded-md bg-beige-200 text-beige-500 text-xs font-bold flex items-center justify-center">
                {index + 1}
              </span>
              {source.page !== null && source.page !== undefined && (
                <span className="text-xs text-gray-400">Page {source.page + 1}</span>
              )}
              {source.source && (
                <span className="text-xs text-gray-400 truncate ml-auto max-w-[120px]" title={source.source}>
                  {source.source}
                </span>
              )}
            </div>

            {/* Source Content */}
            <p className="text-xs text-gray-600 leading-relaxed line-clamp-6">
              {source.content}
            </p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-warmgray/30 bg-sand/30">
        <p className="text-xs text-gray-400 text-center">
          Sources are extracted from your uploaded document
        </p>
      </div>
    </div>
  );
}
