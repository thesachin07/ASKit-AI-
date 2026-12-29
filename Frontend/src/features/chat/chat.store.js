import { create } from "zustand";

const createEmptyChat = (id, title = "New Chat") => ({
    id,
    title,
    messages: [],
    lastUpdated: new Date().toISOString(),
});

export const useChatStore = create((set) => ({
    chats: {},
    currentChatId: null,
    isLoading: false,
    error: null,
    setChats: (chats) => set((state) => {
        const merged = {};
        for (const [chatId, chat] of Object.entries(chats)) {
            merged[chatId] = state.chats[chatId]
                ? { ...chat, messages: state.chats[chatId].messages }
                : chat;
        }
        for (const [chatId, chat] of Object.entries(state.chats)) {
            if (chatId.startsWith("pending-")) merged[chatId] = chat;
        }
        return { chats: merged };
    }),
    reset: () => set({ chats: {}, currentChatId: null, isLoading: false, error: null }),    setCurrentChatId: (currentChatId) => set({ currentChatId }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),
    clearError: () => set({ error: null }),
    createNewChat: ({ chatId, title }) => set((state) => ({
        chats: {
            ...state.chats,
            [chatId]: state.chats[chatId] || createEmptyChat(chatId, title),
        },
    })),
    addNewMessage: ({ chatId, content, role, id }) => set((state) => {
        const chat = state.chats[chatId] || createEmptyChat(chatId);
        if (chat.messages.some((message) => message.id === id)) return state;
        return {
            chats: {
                ...state.chats,
                [chatId]: {
                    ...chat,
                    messages: [...chat.messages, { id: id || `${role}-${Date.now()}`, content, role }],
                    lastUpdated: new Date().toISOString(),
                },
            },
        };
    }),
    addMessages: ({ chatId, messages }) => set((state) => {
        const chat = state.chats[chatId] || createEmptyChat(chatId);
        const existingIds = new Set(chat.messages.map((message) => message.id).filter(Boolean));
        const additions = messages.filter((message) => !existingIds.has(message.id));
        return {
            chats: {
                ...state.chats,
                [chatId]: { ...chat, messages: [...chat.messages, ...additions] },
            },
        };
    }),
    addAiResponse: ({ pendingChatId, chatId, reply, title, requestId }) => set((state) => {
        const pendingChat = state.chats[pendingChatId];
        const aiId = `ai-${requestId || Date.now()}`;
        let sourceChat = pendingChat;
        if (pendingChatId !== chatId && pendingChat) {
            sourceChat = { ...pendingChat, id: chatId, title: title || pendingChat.title };
        } else if (!sourceChat) {
            sourceChat = createEmptyChat(chatId, title);
        }

        if (sourceChat.messages.some((message) => message.id === aiId)) return state;
        const chats = { ...state.chats };
        if (pendingChatId !== chatId) delete chats[pendingChatId];
        const existingChat = chats[chatId];
        chats[chatId] = {
            ...(existingChat || sourceChat),
            id: chatId,
            title: title || existingChat?.title || sourceChat.title,
            messages: [
                ...(existingChat?.messages || sourceChat.messages),
                { id: aiId, content: reply, role: "ai" },
            ],
            lastUpdated: new Date().toISOString(),
        };
        return { chats, currentChatId: chatId };
    }),
    removeChat: (chatId) => set((state) => {
        const chats = { ...state.chats };
        delete chats[chatId];
        const nextId = state.currentChatId === chatId ? null : state.currentChatId;
        return { chats, currentChatId: nextId };
    }),
}));
