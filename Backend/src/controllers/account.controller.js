import userModel from "../models/user.model.js";
import chatModel from "../models/chat.model.js";
import messageModel from "../models/message.model.js";
import { cookieOptions, publicUser } from "../utils/session.js";

function signedOut(res, message) {
    res.clearCookie("token", cookieOptions);
    return res.status(200).json({ message, success: true });
}

export async function logout(req, res) {
    await userModel.updateOne({ _id: req.user.id }, { $pull: { sessions: { _id: req.user.sid } } });
    return signedOut(res, "Logged out");
}

export async function logoutAll(req, res) {
    await userModel.updateOne({ _id: req.user.id }, { $set: { sessions: [] } });
    return signedOut(res, "Logged out of all devices");
}

export async function getSessions(req, res) {
    const user = await userModel.findById(req.user.id).select("sessions");
    res.json({
        sessions: user.sessions.map((s) => ({
            id: s._id.toString(),
            userAgent: s.userAgent,
            createdAt: s.createdAt,
            current: s._id.toString() === req.user.sid,
        })),
    });
}

export async function removeSession(req, res) {
    const { sessionId } = req.params;
    if (!/^[a-f0-9]{24}$/i.test(sessionId)) {
        return res.status(400).json({ message: "Invalid session", success: false });
    }
    await userModel.updateOne({ _id: req.user.id }, { $pull: { sessions: { _id: sessionId } } });
    if (sessionId === req.user.sid) return signedOut(res, "Logged out");
    res.json({ message: "Device signed out", success: true });
}

export async function updateMe(req, res) {
    const { username, phone, preferences = {} } = req.body;
    const user = await userModel.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found", success: false });

    if (username !== undefined) {
        const name = String(username).trim();
        if (name.length < 3 || name.length > 30) {
            return res.status(400).json({ message: "Name must be 3 to 30 characters", success: false });
        }
        if (await userModel.exists({ username: name, _id: { $ne: user._id } })) {
            return res.status(400).json({ message: "This name is already taken", success: false });
        }
        user.username = name;
    }

    if (phone !== undefined) {
        const value = String(phone).trim();
        if (value && !/^\+?[0-9 -]{7,18}$/.test(value)) {
            return res.status(400).json({ message: "Enter a valid phone number", success: false });
        }
        user.phone = value;
    }

    const { theme, language, voice } = preferences;
    if (["light", "dark"].includes(theme)) user.preferences.theme = theme;
    if (["en", "hi"].includes(language)) user.preferences.language = language;
    if (typeof voice === "string") user.preferences.voice = voice.slice(0, 100);

    await user.save();
    res.json({ success: true, user: publicUser(user) });
}

export async function deleteAccount(req, res) {
    const user = await userModel.findById(req.user.id);
    if (!user || !(await user.comparePassword(String(req.body?.password || "")))) {
        return res.status(400).json({ message: "Incorrect password", success: false });
    }
    const chatIds = await chatModel.find({ user: user._id }).distinct("_id");
    await messageModel.deleteMany({ chat: { $in: chatIds } });
    await chatModel.deleteMany({ user: user._id });
    await userModel.deleteOne({ _id: user._id });
    return signedOut(res, "Account deleted");
}