import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000, // 2 min for large uploads
});

/**
 * Upload a PDF document for ingestion.
 * @param {File} file - The PDF file to upload
 * @param {function} onProgress - Progress callback (0-100)
 * @returns {Promise<{status, doc_id, filename, total_chunks, message}>}
 */
export async function uploadDocument(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(pct);
      }
    },
  });

  return response.data;
}

/**
 * Send a chat message about the uploaded document.
 * @param {string} question
 * @param {string} sessionId
 * @param {string} docId
 * @returns {Promise<{answer, session_id, sources}>}
 */
export async function sendMessage(question, sessionId, docId) {
  const response = await api.post('/chat', {
    question,
    session_id: sessionId,
    doc_id: docId,
  });

  return response.data;
}

/**
 * Clear a chat session.
 * @param {string} sessionId
 */
export async function clearSession(sessionId) {
  const response = await api.delete(`/chat/${sessionId}`);
  return response.data;
}

/**
 * Health check.
 */
export async function checkHealth() {
  const response = await api.get('/health');
  return response.data;
}

export default api;
