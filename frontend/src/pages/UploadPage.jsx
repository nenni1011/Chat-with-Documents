import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import FileUploader from '../components/FileUploader';
import LoadingSpinner from '../components/LoadingSpinner';
import { uploadDocument } from '../services/api';

/**
 * UploadPage — The landing page with drag-and-drop PDF upload.
 * Minimal beige/white AI theme with beautiful hover effects.
 */
export default function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
    setError('');
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a PDF file first.');
      return;
    }

    setUploading(true);
    setError('');
    setProgress(0);

    try {
      // Phase 1: Upload
      setProgress(10);
      const result = await uploadDocument(file, (pct) => {
        setProgress(Math.min(pct * 0.5, 50)); // Upload is 0-50%
      });

      // Phase 2: Processing complete
      setProgress(100);
      setProcessing(true);

      // Brief pause to show success state
      await new Promise((r) => setTimeout(r, 800));

      // Navigate to chat with the document info
      const sessionId = uuidv4();
      navigate('/chat', {
        state: {
          docId: result.doc_id,
          sessionId,
          filename: result.filename,
          totalChunks: result.total_chunks,
        },
      });
    } catch (err) {
      const message =
        err.response?.data?.detail || 'Upload failed. Please try again.';
      setError(message);
      setUploading(false);
      setProgress(0);
      setProcessing(false);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Header */}
      <header className="w-full py-6 px-8">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-beige-400 to-beige-500 flex items-center justify-center shadow-md">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-800">Chat with Documents</h1>
            <p className="text-xs text-gray-400">AI-Powered Document Intelligence</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-6 pb-12">
        <div className="w-full max-w-2xl animate-fade-in">
          {/* Hero Text */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-beige-100 text-beige-500 text-sm font-medium mb-4">
              <span className="w-2 h-2 rounded-full bg-beige-400 animate-pulse"></span>
              Powered by AI
            </div>
            <h2 className="text-4xl font-bold text-gray-800 mb-3">
              Upload your document
            </h2>
            <p className="text-gray-500 text-lg max-w-md mx-auto leading-relaxed">
              Drop a PDF and start an intelligent conversation with your document in seconds.
            </p>
          </div>

          {/* Upload Card */}
          <div className="glass-card rounded-2xl p-8 shadow-lg">
            {!uploading ? (
              <>
                <FileUploader
                  onFileSelect={handleFileSelect}
                  selectedFile={file}
                  onRemoveFile={handleRemoveFile}
                />

                {error && (
                  <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm animate-fade-in">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleUpload}
                  disabled={!file}
                  className={`
                    w-full mt-6 py-4 rounded-xl font-semibold text-base
                    transition-all duration-300 ease-out
                    ${file
                      ? 'bg-gradient-to-r from-beige-400 to-beige-500 text-white shadow-md btn-hover-lift hover:shadow-xl cursor-pointer'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }
                  `}
                >
                  {file ? '✨ Process & Start Chatting' : 'Select a PDF to continue'}
                </button>
              </>
            ) : (
              /* Upload Progress State */
              <div className="text-center py-8 animate-fade-in">
                <LoadingSpinner size="lg" />
                <p className="mt-6 text-gray-700 font-medium text-lg">
                  {processing ? 'Almost ready!' : 'Processing your document...'}
                </p>
                <p className="mt-2 text-gray-400 text-sm">
                  {processing
                    ? 'Preparing your AI-powered chat experience'
                    : 'Extracting text, creating embeddings & indexing'}
                </p>

                {/* Progress bar */}
                <div className="mt-6 w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-beige-400 to-beige-500 transition-all duration-700 ease-out"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="mt-2 text-xs text-gray-400">{Math.round(progress)}%</p>
              </div>
            )}
          </div>

          {/* Features */}
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { icon: '📄', title: 'PDF Support', desc: 'Upload any PDF document' },
              { icon: '🧠', title: 'AI Embeddings', desc: 'Smart text understanding' },
              { icon: '💬', title: 'Natural Chat', desc: 'Ask anything about it' },
            ].map((f) => (
              <div
                key={f.title}
                className="glass-card rounded-xl p-4 text-center group hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-default"
              >
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-300">{f.icon}</div>
                <h3 className="text-sm font-semibold text-gray-700">{f.title}</h3>
                <p className="text-xs text-gray-400 mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-gray-400">
        Built with LangChain · OpenAI · ChromaDB
      </footer>
    </div>
  );
}
