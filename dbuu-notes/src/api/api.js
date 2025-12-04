// src/api/api.js
const API_BASE_URL = "http://localhost:3000/api";

export const api = {
  // Get all subjects
  getSubjects: async () => {
    const response = await fetch(`${API_BASE_URL}/subjects`);
    return await response.json();
  },

  // Get notes for a subject
  getNotesBySubject: async (subjectId) => {
    const response = await fetch(`${API_BASE_URL}/subjects/${subjectId}/notes`);
    return await response.json();
  },

  // Upload notes
  uploadNotes: async (formData) => {
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    return await response.json();
  },

  // Increment download count
  incrementDownload: async (noteId) => {
    const response = await fetch(`${API_BASE_URL}/notes/${noteId}/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await response.json();
  },

  // Search notes and subjects
  search: async (query) => {
    const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`);
    return await response.json();
  },

  // Get all notes
  getAllNotes: async () => {
    const response = await fetch(`${API_BASE_URL}/notes`);
    return await response.json();
  },
};