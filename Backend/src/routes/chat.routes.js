import { Router } from 'express';
import { sendMessage, getChats, getMessages, deleteChat, editMessage } from "../controllers/chat.controller.js";
import { guestMessage } from "../controllers/guest.controller.js";
import { guestLimit, userLimit } from "../middleware/limit.middleware.js";
import { authUser } from "../middleware/auth.middleware.js";

const chatRouter = Router();

chatRouter.post("/guest", guestLimit, guestMessage)

chatRouter.post("/message", authUser, userLimit, sendMessage)

chatRouter.get("/", authUser, getChats)

chatRouter.get("/:chatId/messages", authUser, getMessages)

chatRouter.delete("/delete/:chatId", authUser, deleteChat)

chatRouter.put("/:chatId/messages/:messageId", authUser, userLimit, editMessage)

export default chatRouter;