import api from "./axios";

export const getAnnouncements = () => api.get("/announcements");
export const createAnnouncement = (payload) => api.post("/announcements", payload);
export const updateAnnouncement = (id, payload) => api.put(`/announcements/${id}`, payload);
export const deleteAnnouncement = (id) => api.delete(`/announcements/${id}`);
