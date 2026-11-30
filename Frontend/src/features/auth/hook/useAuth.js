import { register, login, getMe } from "../service/auth.api";
import { useAuthStore } from "../auth.store";

export async function handleRegister(username, email, password) {
    const { setLoading, setError } = useAuthStore.getState();
    try {
        setLoading(true);
        setError(null);
        await register(username, email, password);
        return true;
    } catch (error) {
        setError(error.response?.data?.message || "Registration failed");
        return false;
    } finally {
        setLoading(false);
    }
}

export async function handleLogin(email, password) {
    const { setUser, setLoading, setError } = useAuthStore.getState();
    try {
        setLoading(true);
        setError(null);
        const data = await login(email, password);
        setUser(data.user);
        return true;
    } catch (err) {
        setError(err.response?.data?.message || "Login failed");
        return false;
    } finally {
        setLoading(false);
    }
}

export async function handleGetMe() {
    const { setUser, setLoading, setError, resetAuth } = useAuthStore.getState();
    try {
        setLoading(true);
        setError(null);
        const data = await getMe();
        setUser(data.user);
        return true;
    } catch (err) {
        if (err.response?.status === 401) {
            resetAuth();
        } else {
            setError(err.response?.data?.message || "Failed to fetch user data");
        }
        return false;
    } finally {
        setLoading(false);
    }
}

export function useAuth() {
    return {
        handleRegister,
        handleLogin,
        handleGetMe,
    }

}