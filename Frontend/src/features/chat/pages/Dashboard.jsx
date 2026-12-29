import React, { useEffect, useRef, useState } from "react";
import UserMessage from "../components/UserMessage";
import CopyButton from "../components/CopyButton";
import { useSidebarWidth } from "../hooks/useSidebarWidth";
import { editMessage } from "../hooks/editMessage";
import { Volume2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useChat } from "../hooks/useChat";
import AccountMenu from "../../account/AccountMenu";
import { useText } from "../../account/i18n";
import { speak, stopSpeaking } from "../../account/voice";
import { useAuthStore } from "../../auth/auth.store";
import remarkGfm from "remark-gfm";
import { socket } from "../service/chat.socket";
import { useChatStore } from "../chat.store";

const Dashboard = () => {
  const chat = useChat();
  const sidebar = useSidebarWidth();
  const t = useText();
  const preferences = useAuthStore((state) => state.user?.preferences);
  const [speakingId, setSpeakingId] = useState(null);

  const toggleSpeech = (message) => {
    if (speakingId === message.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(message.id);
    speak(
      message.content,
      { voice: preferences?.voice, language: preferences?.language || "en" },
      () => setSpeakingId((id) => (id === message.id ? null : id)),
    );
  };
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const pendingRequests = useRef(new Map());
  const chatRef = useRef(chat);
  const handleSocketResponse = useRef(() => {});
  const handleSocketError = useRef(() => {});
  const chats = useChatStore((state) => state.chats);
  const currentChatId = useChatStore((state) => state.currentChatId);
  const chatError = useChatStore((state) => state.error);

  useEffect(() => {
    const completeRequest = (payload) => {
      const requestId =
        payload.requestId || pendingRequests.current.keys().next().value;
      const pendingRequest = pendingRequests.current.get(requestId);

      if (!pendingRequest) return;

      pendingRequests.current.delete(requestId);
      useChatStore.getState().addAiResponse({
        pendingChatId: pendingRequest.optimisticChatId,
        chatId: payload.chatId,
        reply: payload.reply,
        title: payload.title,
        requestId,
      });
      useChatStore.getState().setLoading(false);
      setIsTyping(false);
    };

    const failRequest = (payload) => {
      const requestId =
        payload.requestId || pendingRequests.current.keys().next().value;
      const pendingRequest = pendingRequests.current.get(requestId);

      if (!pendingRequest) return;

      pendingRequests.current.delete(requestId);
      useChatStore.getState().addNewMessage({
        chatId: pendingRequest.optimisticChatId,
        content: "I couldn't complete that request. Please try again.",
        role: "ai",
        id: `error-${requestId}`,
      });
      useChatStore.getState().setError(payload.error);
      useChatStore.getState().setLoading(false);
      setIsTyping(false);
    };

    handleSocketResponse.current = completeRequest;
    handleSocketError.current = failRequest;
    socket.on("ai-response", completeRequest);
    socket.on("ai-error", failRequest);
    chatRef.current.initializeSocketConnection();
    chatRef.current.handleGetChats();

    return () => {
      socket.off("ai-response", completeRequest);
      socket.off("ai-error", failRequest);
      handleSocketResponse.current = () => {};
      handleSocketError.current = () => {};
    };
  }, []);

  const handleSubmitMessage = (event) => {
    event.preventDefault();
    const trimmedMessage = chatInput.trim();
    if (!trimmedMessage || isTyping) return;

    const requestId = crypto.randomUUID();
    const optimisticChatId = currentChatId || `pending-${requestId}`;
    pendingRequests.current.set(requestId, { optimisticChatId });
    setIsTyping(true);
    setChatInput("");

    chat
      .handleSendMessage({
        message: trimmedMessage,
        chatId: currentChatId,
        optimisticChatId,
        requestId,
        socketId: socket.id,
      })
      .then((data) => {
        if (!pendingRequests.current.has(requestId)) return;

        const fallbackReply = data.aiMessage?.content || data.reply;
        if (fallbackReply && data.chatId) {
          handleSocketResponse.current({
            requestId,
            chatId: data.chatId,
            reply: fallbackReply,
            title: data.chat?.title,
          });
        }
      })
      .catch((error) => {
        handleSocketError.current({ requestId, error: error.message });
      });
  };
  const handleEditMessage = async (messageId, content) => {
    setIsTyping(true);
    await editMessage(currentChatId, messageId, content);
    setIsTyping(false);
  };
  const openChat = (chatId) => {
    chat.handleOpenChat(chatId, chats);
  };

  return (
    <main className="h-screen w-full bg-[var(--bg)] flex font-sans overflow-hidden">
      <aside
        style={{ width: sidebar.width }}
        className="relative hidden md:flex flex-col shrink-0 border-r border-white/[0.06] bg-[var(--sidebar)] px-4 py-6 overflow-hidden"
      >
        <div className="flex items-center gap-2.5 mb-8 px-1">
          <div className="w-8 h-8 rounded-lg bg-[#ffff] flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
              <rect width="64" height="64" rx="16" fill="#f97316" />
              <path d="M14 50l3-11a18 18 0 1 1 6 6z" fill="#fff" />
              <circle cx="32" cy="30" r="7" fill="#f97316" />
            </svg>{" "}
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white/90">
            ASKit
          </span>
        </div>

        <button
          type="button"
          onClick={() => chat.handleNewChat()}
          className="flex items-center gap-2 mb-6 px-3 py-2 rounded-lg border border-white/10 text-white/50 text-[13px] hover:border-white/20 hover:text-white/70 transition-all duration-150 group"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 13 13"
            fill="none"
            className="opacity-60 group-hover:opacity-90"
          >
            <path
              d="M6.5 1.5V11.5M1.5 6.5H11.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          {t.newChat}
        </button>

        <p className="text-[10px] uppercase tracking-widest text-white/25 font-medium mb-2 px-1">
          {t.recents}
        </p>

        <nav className="flex flex-col gap-0.5 overflow-y-auto flex-1">
          {Object.values(chats).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => openChat(c.id)}
              className={`group w-full text-left px-3 py-2 rounded-lg text-[13px] transition-all duration-150 truncate
                ${
                  c.id === currentChatId
                    ? "bg-white/[0.08] text-white font-medium"
                    : "text-white/45 hover:bg-white/[0.05] hover:text-white/75"
                }`}
            >
              {c.title}
            </button>
          ))}
        </nav>

        <div className="mt-4 pt-3 border-t border-white/[0.06]">
          <AccountMenu />
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          onPointerDown={sidebar.startDrag}
          onDoubleClick={sidebar.reset}
          className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize touch-none hover:bg-[#f97316]/50"
        />
      </aside>

      <section className="flex flex-col flex-1 min-w-0 relative">
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center gap-2">
            <div className="md:hidden w-6 h-6 rounded-md bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center">
              <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
                <path
                  d="M7 1L12.5 4.5V9.5L7 13L1.5 9.5V4.5L7 1Z"
                  fill="white"
                  fillOpacity="0.9"
                />
              </svg>
            </div>
            <span className="text-[13px] text-white/30 hidden md:block">
              ASKit
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => chat.handleNewChat()}
              className="md:hidden px-3 py-1.5 rounded-md border border-white/[0.08] text-[11px] text-white/70"
            >
              {t.newChat}
            </button>

            <button
              type="button"
              onClick={() => {
                if (!currentChatId) return;
                chat.handleDeleteChat(currentChatId).catch((error) => {
                  useChatStore
                    .getState()
                    .setError(
                      error.response?.data?.message || "Failed to delete chat",
                    );
                });
              }}
              disabled={!currentChatId}
              className="px-3 py-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] text-white/70 font-medium tracking-wide
transition-all duration-200 ease-out hover:bg-red-500/10 hover:border-red-400/40 hover:text-red-300 hover:shadow-lg hover:shadow-red-500/20 hover:scale-105 active:scale-95"
            >
              {t.delete}
            </button>

            <div className="md:hidden">
              <AccountMenu compact />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 md:px-8 lg:px-16 xl:px-32 py-8 space-y-6 pb-40">
          {chatError && (
            <div
              role="alert"
              className="rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              {chatError}
            </div>
          )}
          {chats[currentChatId]?.messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role !== "user" && (
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center shrink-0 mt-0.5">
                  <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M7 1L12.5 4.5V9.5L7 13L1.5 9.5V4.5L7 1Z"
                      fill="white"
                      fillOpacity="0.85"
                    />
                  </svg>
                </div>
              )}

              <div
                className={`max-w-[72%] text-[14px] leading-relaxed
                  ${message.role === "user" ? "min-w-0" : "text-white/80"}`}
              >
                {message.role === "user" ? (
                  <UserMessage
                    content={message.content}
                    canEdit={
                      !isTyping && !currentChatId?.startsWith("pending-")
                    }
                    onEdit={(text) => handleEditMessage(message.id, text)}
                  />
                ) : (
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => (
                        <p className="mb-3 last:mb-0 text-white/75">
                          {children}
                        </p>
                      ),
                      ul: ({ children }) => (
                        <ul className="mb-3 list-disc pl-5 space-y-1 text-white/70">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="mb-3 list-decimal pl-5 space-y-1 text-white/70">
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => (
                        <li className="text-[13.5px]">{children}</li>
                      ),
                      h1: ({ children }) => (
                        <h1 className="text-base font-semibold text-white/90 mb-2 mt-4">
                          {children}
                        </h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="text-[14px] font-semibold text-white/85 mb-2 mt-3">
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-[13px] font-semibold text-white/80 mb-1 mt-2">
                          {children}
                        </h3>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-semibold text-white/90">
                          {children}
                        </strong>
                      ),
                      code: ({ children, className }) => {
                        const isBlock = className?.includes("language-");
                        return isBlock ? (
                          <code className="block">{children}</code>
                        ) : (
                          <code className="rounded-md bg-white/[0.08] border border-white/[0.06] px-1.5 py-0.5 text-[12.5px] font-mono text-[#f97316]">
                            {" "}
                            {children}
                          </code>
                        );
                      },
                      pre: ({ children }) => (
                        <pre className="mb-3 overflow-x-auto rounded-xl bg-white/[0.04] border border-white/[0.07] p-4 text-[12.5px] font-mono text-white/65">
                          {children}
                        </pre>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="border-l-2 border-[#f97316]/40 pl-3 my-2 text-white/55 italic">
                          {" "}
                          {children}
                        </blockquote>
                      ),
                    }}
                    remarkPlugins={[remarkGfm]}
                  >
                    {message.content}
                  </ReactMarkdown>
                )}
                {message.role !== "user" && (
                  <div className="mt-2 flex items-center gap-3">
                    <CopyButton text={message.content} />
                    <button
                      type="button"
                      onClick={() => toggleSpeech(message)}
                      className="flex items-center gap-1.5 text-[11px] text-white/40 hover:text-white/70"
                    >
                      <Volume2 size={13} />{" "}
                      {speakingId === message.id ? t.stop : t.listen}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-3" aria-live="polite">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center shrink-0">
                <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M7 1L12.5 4.5V9.5L7 13L1.5 9.5V4.5L7 1Z"
                    fill="white"
                    fillOpacity="0.85"
                  />
                </svg>
              </div>
              <div
                className="typing-dots text-white/50"
                aria-label="AI is thinking"
              >
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          )}
        </div>

        {/* ── Input Footer ── */}
        <div className="absolute bottom-0 left-0 right-0 px-4 md:px-8 lg:px-16 xl:px-32 pb-6 pt-4 bg-gradient-to-t from-[var(--fade)] via-[var(--fade)] to-transparent">
          {" "}
          <form
            onSubmit={handleSubmitMessage}
            className="flex items-end gap-2 bg-[var(--composer)] border border-white/[0.09] rounded-2xl px-4 py-3 focus-within:border-white/20 transition-colors duration-200 shadow-xl shadow-black/30"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={t.ask}
              className="flex-1 bg-transparent text-[14px] text-white/85 placeholder-white/20 outline-none py-0.5 min-h-[24px]"
            />

            <button
              type="submit"
              disabled={!chatInput.trim() || isTyping}
              className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-150
                ${
                  chatInput.trim() && !isTyping
                    ? "bg-[#f97316] text-[#fff] hover:opacity-90 active:scale-95"
                    : "bg-white/[0.05] text-white/20 cursor-not-allowed"
                }`}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path
                  d="M6.5 11V2M2 6.5L6.5 2L11 6.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};

export default Dashboard;
