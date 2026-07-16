import api from "./axios";

export const getNotesForSubject = (subjectId) => api.get(`/notes/${subjectId}`);
export const uploadNote = (subjectId, file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post(`/notes/${subjectId}`, formData);
};
export const deleteNote = (id) => api.delete(`/notes/${id}`);
