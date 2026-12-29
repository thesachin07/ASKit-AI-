import jwt from "jsonwebtoken";

import userModel from "../models/user.model.js";

export async function verifySession(token) {
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return null;
    }
    if (!decoded.id || !decoded.sid) return null;
    const active = await userModel.exists({ _id: decoded.id, "sessions._id": decoded.sid });
    return active ? decoded : null;
}

export async function authUser(req, res, next) {
    const token = req.cookies.token;
    const decoded = token ? await verifySession(token) : null;

    if (!decoded) {
        return res.status(401).json({
            message: "Unauthorized",
            success: false,
            err: "Please log in again"
        })
    }

   req.user = decoded;
   next();

}
