import { initializeSocketConnection } from "../service/chat.socket";
import { sendMessage, getChats, getMessages, deleteChat } from "../service/chat.api";
import { useChatStore } from "../chat.store";


export const useChat = () => {
    async function handleSendMessage({ message, chatId, socketId, requestId, optimisticChatId }) {
        const targetChatId = chatId || optimisticChatId;
        const store = useChatStore.getState();

        if (!chatId) {
            store.createNewChat({
                chatId: targetChatId,
                title: "New Chat",
            })
        }

        store.addNewMessage({
            chatId: targetChatId,
            content: message,
            role: "user",
            id: `user-${requestId}`,
        })
        store.setCurrentChatId(targetChatId)
        store.setLoading(true)
        store.clearError()

        return sendMessage({ message, chatId, socketId, requestId })
    }

    async function handleGetChats() {
        const store = useChatStore.getState();
        store.setLoading(true)
        try {
            const data = await getChats()
            const formattedChats = data.chats.reduce((acc, chat) => {
                acc[chat._id] = {
                    id: chat._id,
                    title: chat.title,
                    messages: [],
                    lastUpdated: chat.updatedAt,
                }
                return acc
            }, {})
            store.setChats(formattedChats)
        } catch (error) {
            store.setError(error.response?.data?.message || "Failed to load chats")
        } finally {
            store.setLoading(false)
        }
    }

    async function handleOpenChat(chatId, chats) {
        if (chats[ chatId ]?.messages.length === 0) {
            const data = await getMessages(chatId)
            const { messages } = data

            const formattedMessages = messages.map((msg) => ({
                id: msg._id,
                content: msg.content,
                role: msg.role,
            }))

            useChatStore.getState().addMessages({
                chatId,
                messages: formattedMessages,
            })
        }
        useChatStore.getState().setCurrentChatId(chatId)
    }

    async function handleNewChat() {
        useChatStore.getState().setCurrentChatId(null)
    }

    async function handleDeleteChat(chatId) {
        if (!chatId) return;
        await deleteChat(chatId)
        useChatStore.getState().removeChat(chatId)
    }

    return {
        initializeSocketConnection,
        handleSendMessage,
        handleGetChats,
        handleOpenChat,
        handleNewChat,
        handleDeleteChat,
    }

}