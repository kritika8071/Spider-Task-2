import api from "./axios";

export const getSubjects = () => api.get("/subjects");
export const getSubjectById = (id) => api.get(`/subjects/${id}`);
export const createSubject = (payload) => api.post("/subjects", payload);
export const deleteSubject = (id) => api.delete(`/subjects/${id}`);
