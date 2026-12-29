import api from "../../../api";
import { useChatStore } from "../chat.store";

const setMessages = (chatId, messages) =>
    useChatStore.setState((state) =>
        state.chats[chatId]
            ? { chats: { ...state.chats, [chatId]: { ...state.chats[chatId], messages } } }
            : state);

// Shows the new text at once, drops the old replies, then adds the new answer.
export async function editMessage(chatId, messageId, content) {
    const before = useChatStore.getState().chats[chatId].messages;
    const index = before.findIndex((m) => m.id === messageId);
    const updated = [...before.slice(0, index), { ...before[index], content }];
    useChatStore.getState().clearError();
    setMessages(chatId, updated);

    try {
        const { data } = await api.put(`/api/chats/${chatId}/messages/${messageId}`, { content });
        setMessages(chatId, [...updated, { id: data.aiMessage._id, content: data.aiMessage.content, role: "ai" }]);
    } catch (error) {
        setMessages(chatId, before);
        useChatStore.getState().setError(error.response?.data?.message || "Could not edit the message");
    }
}