import { create } from "zustand";

export const useAuthStore = create((set) => ({
    user: null,
    loading: true,
    error: null,
    setUser: (user) => set({ user, error: null }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    clearError: () => set({ error: null }),
    resetAuth: () => set({ user: null, loading: false, error: null }),
}));