import { useAuthStore } from "../auth/auth.store";
import { useChatStore } from "../chat/chat.store";
import { socket } from "../../socket";
import { updateMe } from "./account.api";

// Clears everything that belongs to the signed-in user. Protected then shows Login.
export function clearSession() {
    window.speechSynthesis?.cancel();
    socket.disconnect();
    useChatStore.getState().reset();
    useAuthStore.getState().resetAuth();
}

// Applies a preference immediately and saves it to the account.
export async function savePreference(key, value) {
    const { user, setUser } = useAuthStore.getState();
    const preferences = { ...user.preferences, [key]: value };
    setUser({ ...user, preferences });
    try {
        await updateMe({ preferences: { [key]: value } });
    } catch (error) {
        setUser(user);
        throw error;
    }
}