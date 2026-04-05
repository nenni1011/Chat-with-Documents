import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

/**
 * FileUploader — Drag & drop zone with beautiful hover effects.
 */
export default function FileUploader({ onFileSelect, selectedFile, onRemoveFile }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    multiple: false,
  });

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  if (selectedFile) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center gap-4 p-4 bg-beige-50 rounded-xl border border-beige-200">
          {/* File Icon */}
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-beige-300 to-beige-400 flex items-center justify-center flex-shrink-0 shadow-sm">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>

          {/* File Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">
              {selectedFile.name}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {formatFileSize(selectedFile.size)} • PDF Document
            </p>
          </div>

          {/* Remove Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemoveFile();
            }}
            className="w-8 h-8 rounded-lg bg-white text-gray-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-all duration-200 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Ready Indicator */}
        <div className="mt-3 flex items-center gap-2 text-sm text-green-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          File ready for processing
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`
        relative rounded-xl border-2 border-dashed p-10 text-center cursor-pointer
        transition-all duration-300 ease-out group
        ${isDragActive && !isDragReject
          ? 'border-beige-400 bg-beige-50 scale-[1.02]'
          : isDragReject
            ? 'border-red-300 bg-red-50'
            : 'border-gray-200 hover:border-beige-300 hover:bg-beige-50/50'
        }
      `}
    >
      <input {...getInputProps()} />

      {/* Animated background orb */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-500">
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-beige-300 to-beige-400 blur-3xl"></div>
      </div>

      <div className="relative z-10">
        {/* Upload Icon */}
        <div className="w-16 h-16 mx-auto rounded-2xl bg-beige-100 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
          <svg
            className={`w-8 h-8 transition-all duration-300 ${
              isDragActive ? 'text-beige-500 scale-110' : 'text-beige-400'
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
        </div>

        {isDragActive && !isDragReject ? (
          <p className="text-beige-500 font-medium text-lg">Drop your PDF here!</p>
        ) : isDragReject ? (
          <p className="text-red-500 font-medium">Only PDF files are accepted</p>
        ) : (
          <>
            <p className="text-gray-700 font-medium text-lg mb-1">
              Drag & drop your PDF here
            </p>
            <p className="text-gray-400 text-sm">
              or <span className="text-beige-500 font-medium hover:underline">browse files</span> from your computer
            </p>
            <p className="text-gray-300 text-xs mt-3">
              Maximum file size: 20MB
            </p>
          </>
        )}
      </div>
    </div>
  );
}
