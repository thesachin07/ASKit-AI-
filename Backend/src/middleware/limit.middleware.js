
const counts = new Map();
const DAY = 24 * 60 * 60 * 1000;

export const GUEST_LIMIT = 5;          // per browser session
const GUEST_IP_LIMIT = 20;             // per IP per day, so new sessions can't bypass the limit
export const USER_LIMIT = 100;         // per account per day

function entry(key) {
    const now = Date.now();
    let item = counts.get(key);
    if (!item || item.resetAt < now) {
        item = { used: 0, resetAt: now + DAY };
        counts.set(key, item);
    }
    return item;
}

function take(res, rules) {
    const items = rules.map(([key]) => entry(key));
    if (items.some((item, i) => item.used >= rules[i][1])) return false;
    items.forEach((item) => item.used++);
    res.on("finish", () => {
        if (res.statusCode >= 400) items.forEach((item) => item.used--);
    });
    return true;
}

export function guestLimit(req, res, next) {
    const guestId = String(req.body?.guestId || "");
    if (!/^[\w-]{10,64}$/.test(guestId)) {
        return res.status(400).json({ message: "Invalid guest session" });
    }
    if (!take(res, [[`guest:${guestId}`, GUEST_LIMIT], [`ip:${req.ip}`, GUEST_IP_LIMIT]])) {
        return res.status(429).json({ message: "Free limit reached. Sign up to keep chatting.", remaining: 0 });
    }
    req.remaining = GUEST_LIMIT - entry(`guest:${guestId}`).used;
    next();
}

export function userLimit(req, res, next) {
    if (!take(res, [[`user:${req.user.id}`, USER_LIMIT]])) {
        return res.status(429).json({ message: "Daily message limit reached. Please try again tomorrow." });
    }
    next();
}