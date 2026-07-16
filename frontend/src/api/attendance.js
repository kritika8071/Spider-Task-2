import api from "./axios";

export const getRoster = () => api.get("/attendance/roster");
export const markAttendance = (payload) => api.post("/attendance", payload);
export const getSubjectAttendance = (subjectId) => api.get(`/attendance/subject/${subjectId}`);
export const getAttendanceForDate = (subjectId, date) =>
  api.get(`/attendance/subject/${subjectId}/date/${date}`);
