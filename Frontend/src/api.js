import axios from "axios";
import { useAuthStore } from "./features/auth/auth.store";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true,
});

// If this device was signed out from elsewhere, go back to the login page.
api.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 429) error.message = error.response.data.message;
    if (error.response?.status === 401) useAuthStore.getState().resetAuth();
    return Promise.reject(error);
});

export default api;