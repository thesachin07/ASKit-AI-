import { useEffect } from "react";
import { useAuthStore } from "../auth/auth.store";

function readSaved() {
    try {
        return localStorage.getItem("theme");
    } catch {
        return null;
    }
}

export function useTheme() {
    const theme = useAuthStore((state) => state.user?.preferences?.theme) || readSaved() || "dark";

    useEffect(() => {
        document.documentElement.dataset.theme = theme === "light" ? "light" : "dark";
        try {
            localStorage.setItem("theme", theme);
        } catch {
            // storage can be blocked; the theme still applies
        }
    }, [theme]);
}