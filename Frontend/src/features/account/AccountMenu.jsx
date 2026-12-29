import React, { useEffect, useRef, useState } from "react";
import { LogOut, Settings } from "lucide-react";
import { useAuthStore } from "../auth/auth.store";
import { logout } from "./account.api";
import { clearSession } from "./session";
import { useText } from "./i18n";
import SettingsModal from "./SettingsModal";

const itemClass = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-white/85 hover:bg-white/[0.07]";

// compact: avatar only, menu opens downwards (used in the mobile header)
const AccountMenu = ({ compact = false }) => {
    const user = useAuthStore((state) => state.user);
    const t = useText();
    const [open, setOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [error, setError] = useState("");
    const ref = useRef(null);

    useEffect(() => {
        if (!open) return;
        const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    if (!user) return null;
    const initials = user.username.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

    const handleLogout = async () => {
        setError("");
        try {
            await logout();
            clearSession();
        } catch (err) {
            if (err.response?.status === 401) clearSession();
            else setError(err.response?.data?.message || "Logout failed. Please try again.");
        }
    };

    return (
        <div ref={ref} className="relative">
            {open && (
                <div role="menu" className={`absolute z-30 w-56 rounded-2xl border border-white/10 bg-[var(--panel)] p-2 shadow-2xl shadow-black/40 ${compact ? "right-0 top-full mt-2" : "bottom-full left-0 mb-2"}`}>
                    <button type="button" role="menuitem" className={itemClass} onClick={() => { setOpen(false); setSettingsOpen(true); }}>
                        <Settings size={16} /> {t.settings}
                    </button>
                    <button type="button" role="menuitem" className={itemClass} onClick={handleLogout}>
                        <LogOut size={16} /> {t.logout}
                    </button>
                    {error && <p role="alert" className="px-3 py-1 text-[12px] text-red-300">{error}</p>}
                </div>
            )}

            <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label="My Account" onClick={() => setOpen(!open)}
                className={`flex items-center gap-2.5 rounded-xl text-left hover:bg-white/[0.06] ${compact ? "p-1" : "w-full px-2 py-2"}`}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f97316] text-[11px] font-semibold text-[#fff]">{initials}</span>
                {!compact && (
                    <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-white/85">{user.username}</span>
                    </span>
                )}
            </button>

            {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
        </div>
    );
};

export default AccountMenu;