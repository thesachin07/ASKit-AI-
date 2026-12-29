export const cookieOptions = {
    httpOnly: true,
    sameSite: "none",
    secure: true,
};

export function publicUser(user) {
    return {
        id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        preferences: user.preferences,
    };
}