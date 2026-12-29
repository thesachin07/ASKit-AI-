import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { verifySession } from "../middleware/auth.middleware.js";

export let io = null;

export function initSocket(httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: (process.env.FRONTEND_URL || "http://localhost:5173").split(",").map((origin) => origin.trim()),
            credentials: true,
        }
    })

    io.use(async(socket, next) => {
        const cookieHeader = socket.handshake.headers.cookie || "";
        const token = cookieHeader
            .split(";")
            .map((part) => part.trim())
            .find((part) => part.startsWith("token="))
            ?.slice("token=".length);

        if (!token) {
            return next(new Error("Unauthorized"));
        }

        try {
            const decoded = await verifySession(decodeURIComponent(token));
            if (!decoded) return next(new Error("Unauthorized"));
            socket.data.userId = decoded.id;
            next();
        } catch {
            next(new Error("Unauthorized"));
        }
    });

    console.log("Socket.io server is RUNNING")

    io.on("connection", (socket) => {
        console.log("A user connected: " + socket.id)

        socket.on("disconnect", (reason) => {
            console.log(`A user disconnected: ${socket.id} (${reason})`)
        })
    })

    return io;
}

export function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized")
    }

    return io
}