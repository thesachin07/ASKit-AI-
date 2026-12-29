import api from "../../api";

export const logout = () => api.post("/api/auth/logout");
export const logoutAll = () => api.post("/api/auth/logout-all");
export const getSessions = async () => (await api.get("/api/auth/sessions")).data.sessions;
export const removeSession = (id) => api.delete(`/api/auth/sessions/${id}`);
export const updateMe = async (changes) => (await api.patch("/api/auth/me", changes)).data.user;
export const deleteAccount = (password) => api.delete("/api/auth/me", { data: { password } });