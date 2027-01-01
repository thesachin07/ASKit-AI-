import { generateResponse } from "../services/ai.service.js";

export async function guestMessage(req, res) {
    const message = String(req.body.message || "").trim();
    if (!message || message.length > 2000) {
        return res.status(400).json({ message: "Message must be 1 to 2000 characters" });
    }

    const history = (Array.isArray(req.body.history) ? req.body.history : [])
        .slice(-8)
        .filter((m) => m && ["user", "ai"].includes(m.role) && typeof m.content === "string")
        .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

    try {
        const reply = await generateResponse([...history, { role: "user", content: message }]);
        return res.json({ reply, remaining: req.remaining });
    } catch (error) {
        console.error("Guest chat error:", error);
        return res.status(500).json({ message: "Unable to get an answer. Please try again." });
    }
}