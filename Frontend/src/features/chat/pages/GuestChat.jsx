import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import api from "../../../api";

const LIMIT = 5;

const read = (key, fallback) => JSON.parse(sessionStorage.getItem(key)) ?? fallback;
const write = (key, value) => sessionStorage.setItem(key, JSON.stringify(value));

function getGuestId() {
    const id = read("guestId", null) || crypto.randomUUID();
    write("guestId", id);
    return id;
}

const GuestChat = () => {
    const [messages, setMessages] = useState(() => read("guestMessages", []));
    const [remaining, setRemaining] = useState(() => read("guestRemaining", LIMIT));
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => write("guestMessages", messages), [messages]);
    useEffect(() => write("guestRemaining", remaining), [remaining]);

    const send = async (event) => {
        event.preventDefault();
        const text = input.trim();
        if (!text || loading || remaining <= 0) return;

        const history = messages;
        setMessages([...history, { role: "user", content: text }]);
        setInput("");
        setError("");
        setLoading(true);
        try {
            const { data } = await api.post("/api/chats/guest", { message: text, history, guestId: getGuestId() });
            setMessages((list) => [...list, { role: "ai", content: data.reply }]);
            setRemaining(data.remaining);
        } catch (err) {
            setMessages(history);
            setInput(text);
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
            if (err.response?.status === 429) setRemaining(0);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex h-screen flex-col bg-[var(--bg)] text-white">
            <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="flex items-center gap-2">
                    <img src="/logo.svg" alt="" className="h-8 w-8" />
                    <span className="font-semibold">AskIt</span>
                </div>
                <div className="flex gap-2 text-[13px]">
                    <Link to="/login" className="rounded-full border border-white/15 px-4 py-1.5">Log in</Link>
                    <Link to="/register" className="rounded-full bg-[#f97316] px-4 py-1.5 text-[#fff]">Sign up</Link>
                </div>
            </header>

            <div className="mx-auto w-full max-w-3xl flex-1 space-y-5 overflow-y-auto px-4 py-6 text-[14px]">
                {!messages.length && (
                    <div className="pt-24 text-center">
                        <h1 className="text-2xl font-semibold">What do you want to know?</h1>
                        <p className="mt-2 text-white/50">No signup needed. Sign up to save your chats.</p>
                    </div>
                )}
                {messages.map((m, i) => m.role === "user" ? (
                    <p key={i} className="ml-auto w-fit max-w-[80%] whitespace-pre-wrap rounded-2xl bg-white/[0.07] px-4 py-3">{m.content}</p>
                ) : (
                    <div key={i} className="space-y-3 leading-relaxed [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_ul]:list-disc [&_ul]:pl-5">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    </div>
                ))}
                {loading && <p className="text-white/50" aria-live="polite">Thinking...</p>}
                {error && <p role="alert" className="rounded-lg bg-red-500/10 px-4 py-3 text-red-300">{error}</p>}
            </div>

            <div className="mx-auto w-full max-w-3xl px-4 pb-5">
                {remaining <= 0 ? (
                    <div className="rounded-2xl border border-[#f97316]/50 p-5 text-center">
                        <p className="font-semibold">You have used all your free messages</p>
                        <p className="mt-1 text-[13px] text-white/50">Create a free account to save chats and get a higher limit.</p>
                        <Link to="/register" className="mt-3 inline-block rounded-full bg-[#f97316] px-5 py-2 text-[13px] text-[#fff]">Sign up free</Link>
                    </div>
                ) : (
                    <>
                        <form onSubmit={send} className="flex gap-2 rounded-2xl border border-white/10 bg-[var(--composer)] px-4 py-3">
                            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={2000} placeholder="Ask anything..." className="flex-1 bg-transparent outline-none" />
                            <button disabled={!input.trim() || loading} className="rounded-xl bg-[#f97316] px-4 py-1 text-[13px] text-[#fff] disabled:opacity-40">Send</button>
                        </form>
                        <p className="mt-2 text-center text-[12px] text-white/40">{remaining} of {LIMIT} free messages left</p>
                    </>
                )}
            </div>
        </main>
    );
};

export default GuestChat;