import { generateResponse, generateChatTitle } from "../services/ai.service.js";
import chatModel from "../models/chat.model.js"
import messageModel from "../models/message.model.js";
import userModel from "../models/user.model.js";
import { getIO } from "../sockets/server.socket.js";

export async function sendMessage(req, res) {
    const { message, chat: chatId } = req.body;
    const socketId = req.get("x-socket-id");
    const requestId = req.get("x-request-id");

    try {
        let title = null;
        let chat = null;
        const activeChatId = chatId;

        if (!activeChatId) {
            title = await generateChatTitle(message);
            chat = await chatModel.create({
                user: req.user.id,
                title
            });
        }

        const resolvedChatId = activeChatId || chat._id;
        if (activeChatId) {
            const ownedChat = await chatModel.exists({
                _id: activeChatId,
                user: req.user.id
            });
            if (!ownedChat) {
                return res.status(404).json({
                    message: "Chat not found",
                    requestId
                });
            }
        }

        await messageModel.create({
            chat: resolvedChatId,
            content: message,
            role: "user",
            clientId: requestId ? `user-${requestId}` : undefined
        });

        const messages = await messageModel.find({ chat: resolvedChatId }).sort({ createdAt: 1 });
        const user = await userModel.findById(req.user.id).select("preferences");
        const result = await generateResponse(messages, user?.preferences?.language);

        const aiMessage = await messageModel.create({
            chat: resolvedChatId,
            content: result,
            role: "ai"
        });

        const payload = {
            reply: result,
            chatId: resolvedChatId.toString(),
            title: chat?.title || null,
            requestId
        };

        if (socketId) {
            const targetSocket = getIO().sockets.sockets.get(socketId);
            if (targetSocket?.data.userId === req.user.id) {
                targetSocket.emit("ai-response", payload);
            }
        }

        return res.status(201).json({
            title,
            chat,
            chatId: resolvedChatId.toString(),
            aiMessage,
            requestId
        });
    } catch (error) {
        console.error("Error processing chat message:", error);

        if (socketId) {
            const targetSocket = getIO().sockets.sockets.get(socketId);
            if (targetSocket?.data.userId === req.user.id) {
                targetSocket.emit("ai-error", {
                    error: error.message,
                    requestId
                });
            }
        }

        return res.status(500).json({
            message: "Unable to process chat message",
            error: error.message,
            requestId
        });
    }

}

export async function getChats(req, res) {
    const user = req.user

    const chats = await chatModel.find({ user: user.id }).sort({ updatedAt: -1 })

    res.status(200).json({
        message: "Chats retrieved successfully",
        chats
    })
}

export async function getMessages(req, res) {
    const { chatId } = req.params;

    const chat = await chatModel.findOne({
        _id: chatId,
        user: req.user.id
    })

    if (!chat) {
        return res.status(404).json({
            message: "Chat not found"
        })
    }

    const messages = await messageModel.find({ chat: chatId }).sort({ createdAt: 1 })

    res.status(200).json({
        message: "Messages retrieved successfully",
        messages
    })
}

export async function deleteChat(req, res) {

    const { chatId } = req.params;

    const chat = await chatModel.findOne({
        _id: chatId,
        user: req.user.id
    })

    if (!chat) {
        return res.status(404).json({
            message: "Chat not found"
        })
    }

    await messageModel.deleteMany({ chat: chatId })
    await chatModel.findByIdAndDelete(chatId)

    res.status(200).json({
        message: "Chat deleted successfully"
    })
}

export async function editMessage(req, res) {
    const { chatId, messageId } = req.params;
    const content = String(req.body.content || "").trim();
    if (!content) {
        return res.status(400).json({ message: "Message cannot be empty" });
    }

    try {
        const chat = await chatModel.findOne({ _id: chatId, user: req.user.id });
        if (!chat) {
            return res.status(404).json({ message: "Chat not found" });
        }

        const messages = await messageModel.find({ chat: chatId }).sort({ createdAt: 1 });
        // Messages sent in this browser session are known by clientId, older ones by _id
        const index = messages.findIndex((m) =>
            m.role === "user" && (m._id.toString() === messageId || m.clientId === messageId));
        if (index === -1) {
            return res.status(404).json({ message: "Message not found" });
        }

        const target = messages[index];
        // Generate first, so nothing is lost if the AI request fails
        const reply = await generateResponse([...messages.slice(0, index), { role: "user", content }]);

        target.content = content;
        await target.save();
        await messageModel.deleteMany({ _id: { $in: messages.slice(index + 1).map((m) => m._id) } });
        const aiMessage = await messageModel.create({ chat: chatId, content: reply, role: "ai" });

        return res.json({ aiMessage });
    } catch (error) {
        console.error("Error editing message:", error);
        return res.status(500).json({ message: "Unable to edit message" });
    }
}