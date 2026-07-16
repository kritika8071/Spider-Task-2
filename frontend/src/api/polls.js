import api from "./axios";

export const createPoll = (payload) => api.post("/polls", payload);
export const getActivePolls = () => api.get("/polls/active");
export const getClosedPolls = () => api.get("/polls/closed");
export const votePoll = (id, optionIndex) => api.post(`/polls/${id}/vote`, { optionIndex });
export const closePoll = (id) => api.patch(`/polls/${id}/close`);
