import { Router } from 'express';
import { sendMessage, getChats, getMessages, deleteChat, editMessage } from "../controllers/chat.controller.js";
import { authUser } from "../middleware/auth.middleware.js";

const chatRouter = Router();


chatRouter.post("/message", authUser, sendMessage)

chatRouter.get("/", authUser, getChats)

chatRouter.get("/:chatId/messages", authUser, getMessages)

chatRouter.delete("/delete/:chatId", authUser, deleteChat)

chatRouter.put("/:chatId/messages/:messageId", authUser, editMessage)
export default chatRouter;