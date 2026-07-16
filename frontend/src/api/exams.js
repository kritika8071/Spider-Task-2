import api from "./axios";

export const getExams = () => api.get("/exams");
export const createExam = (payload) => api.post("/exams", payload);
export const deleteExam = (id) => api.delete(`/exams/${id}`);
