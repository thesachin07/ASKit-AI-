import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Moon, Settings, Sun, User, X } from "lucide-react";
import { useAuthStore } from "../auth/auth.store";
import { deleteAccount, getSessions, logoutAll, removeSession, updateMe } from "./account.api";
import { clearSession, savePreference } from "./session";
import { useText } from "./i18n";
import { speak, stopSpeaking, useVoices } from "./voice";

const pill = "rounded-full border border-white/15 px-4 py-1.5 text-[13px] text-white/85 hover:bg-white/[0.07] disabled:opacity-50";
const danger = "rounded-full border border-red-500/60 px-4 py-1.5 text-[13px] text-red-400 hover:bg-red-500/10 disabled:opacity-50";
const field = "rounded-lg border border-white/15 bg-transparent px-3 py-1.5 text-[13px] text-white outline-none focus:border-[#f97316]";
const select = "max-w-[60%] rounded-full border border-white/15 bg-[var(--panel)] px-4 py-1.5 text-[13px] text-white/85";

const Row = ({ label, children }) => (
    <div className="flex min-h-[64px] flex-wrap items-center justify-between gap-3 border-b border-white/10 py-3 last:border-0">
        <span className="text-[14px] text-white/85">{label}</span>
        {children}
    </div>
);

const maskEmail = (email) => {
    const [name, domain] = email.split("@");
    return `${name.slice(0, 3)}******${name.length > 6 ? name.slice(-3) : ""}@${domain}`;
};

const deviceName = (ua = "") => {
    const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
    const os = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "device";
    return `${browser} · ${os}`;
};

const SettingsModal = ({ onClose }) => {
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);
    const t = useText();
    const { theme = "dark", voice = "" } = user?.preferences || {};
    const language = "en";
    const voices = useVoices(language);
    const [tab, setTab] = useState("general");
    const [editing, setEditing] = useState(null);
    const [draft, setDraft] = useState("");
    const [sessions, setSessions] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("keydown", onKey);
            stopSpeaking();
        };
    }, [onClose]);

    if (!user) return null;

    const run = async (action) => {
        setBusy(true);
        setError("");
        try {
            await action();
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setBusy(false);
        }
    };

    const saveField = (event) => {
        event.preventDefault();
        run(async () => {
            setUser(await updateMe({ [editing]: draft }));
            setEditing(null);
        });
    };

    // A plain function, not a component, so the input keeps focus while typing.
    const editableRow = (key, label, value) => (
        <Row label={label}>
            {editing === key ? (
                <form onSubmit={saveField} className="flex flex-wrap gap-2">
                    <input autoFocus aria-label={label} value={draft} onChange={(e) => setDraft(e.target.value)} className={field} />
                    <button className={pill} disabled={busy}>{t.save}</button>
                    <button type="button" className={pill} onClick={() => setEditing(null)}>{t.cancel}</button>
                </form>
            ) : (
                <span className="flex items-center gap-3">
                    <span className="text-[14px] text-white/70">{value || "-"}</span>
                    <button type="button" className={pill} onClick={() => { setEditing(key); setDraft(value || ""); setError(""); }}>{t.edit}</button>
                </span>
            )}
        </Row>
    );

    const toggleDevices = () => run(async () => setSessions(sessions ? null : await getSessions()));

    const signOutDevice = (session) => run(async () => {
        await removeSession(session.id);
        if (session.current) clearSession();
        else setSessions((list) => list.filter((s) => s.id !== session.id));
    });

    const handleLogoutAll = () => {
        if (!window.confirm(t.confirmLogoutAll)) return;
        run(async () => {
            await logoutAll();
            clearSession();
        });
    };

    const handleDelete = (event) => {
        event.preventDefault();
        run(async () => {
            await deleteAccount(password);
            clearSession();
        });
    };

    const tabs = [["general", t.general, Settings], ["profile", t.profile, User]];
    const themes = [["light", t.light, Sun], ["dark", t.dark, Moon]];

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div role="dialog" aria-modal="true" aria-label={t.settings} className="flex h-[520px] max-h-full w-full max-w-3xl flex-col rounded-3xl border border-white/10 bg-[var(--panel)] p-5 text-white shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{t.settings}</h2>
                    <button type="button" aria-label={t.close} onClick={onClose} className="rounded-lg p-1 hover:bg-white/10"><X size={20} /></button>
                </div>

                <div className="flex min-h-0 flex-1 flex-col gap-4 sm:flex-row sm:gap-8">
                    <div className="flex shrink-0 gap-2 sm:w-44 sm:flex-col">
                        {tabs.map(([key, label, Icon]) => (
                            <button key={key} type="button" onClick={() => { setTab(key); setError(""); }}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] ${tab === key ? "bg-white/[0.1]" : "hover:bg-white/[0.05]"}`}>
                                <Icon size={16} /> {label}
                            </button>
                        ))}
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto">
                        {error && <p role="alert" className="mb-3 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-[13px] text-red-300">{error}</p>}

                        {tab === "general" ? (
                            <>
                                <p className="mb-2 text-[14px] text-white/85">{t.theme}</p>
                                <div className="mb-3 grid grid-cols-2 gap-3">
                                    {themes.map(([key, label, Icon]) => (
                                        <button key={key} type="button" aria-pressed={theme === key} onClick={() => run(() => savePreference("theme", key))}
                                            className={`flex flex-col items-center gap-1 rounded-2xl border py-5 text-[13px] ${theme === key ? "border-[#f97316] bg-white/[0.1]" : "border-white/10 hover:bg-white/[0.05]"}`}>
                                            <Icon size={18} /> {label}
                                        </button>
                                    ))}
                                </div>
                               
                                <Row label={t.voice}>
                                    <span className="flex min-w-0 max-w-full items-center justify-end gap-2">
                                        <select aria-label={t.voice} value={voice} onChange={(e) => run(() => savePreference("voice", e.target.value))} className={select}>
                                            <option value="">{t.defaultVoice}</option>
                                            {voices.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
                                        </select>
                                        <button type="button" className={pill} onClick={() => speak(t.previewText, { voice})}>{t.preview}</button>
                                    </span>
                                </Row>
                            </>
                        ) : (
                            <>
                                {editableRow("username", t.name, user.username)}
                                <Row label={t.email}><span className="text-[14px] text-white/70">{maskEmail(user.email)}</span></Row>
                                {editableRow("phone", t.phone, user.phone)}
                                <Row label={t.devices}>
                                    <button type="button" className={pill} disabled={busy} onClick={toggleDevices}>{sessions ? t.hide : t.manage}</button>
                                </Row>
                                {sessions?.map((s) => (
                                    <div key={s.id} className="flex items-center justify-between gap-3 py-2 pl-3 text-[13px]">
                                        <span className="text-white/70">
                                            {deviceName(s.userAgent)} · {new Date(s.createdAt).toLocaleDateString()}
                                            {s.current && <b className="ml-2 text-[#f97316]">{t.thisDevice}</b>}
                                        </span>
                                        <button type="button" className={pill} disabled={busy} onClick={() => signOutDevice(s)}>{t.signOut}</button>
                                    </div>
                                ))}
                                <Row label={t.logoutAll}>
                                    <button type="button" className={danger} disabled={busy} onClick={handleLogoutAll}>{t.logout}</button>
                                </Row>
                                <Row label={t.deleteAccount}>
                                    <button type="button" className={danger} onClick={() => setDeleting(!deleting)}>{t.delete}</button>
                                </Row>
                                {deleting && (
                                    <form onSubmit={handleDelete} className="space-y-2 pb-3">
                                        <p className="text-[13px] text-white/70">{t.deleteWarning}</p>
                                        <div className="flex flex-wrap gap-2">
                                            <input type="password" required aria-label={t.password} placeholder={t.password} value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
                                            <button className={danger} disabled={busy}>{t.deleteAccount}</button>
                                            <button type="button" className={pill} onClick={() => { setDeleting(false); setPassword(""); }}>{t.cancel}</button>
                                        </div>
                                    </form>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
};

export default SettingsModal;