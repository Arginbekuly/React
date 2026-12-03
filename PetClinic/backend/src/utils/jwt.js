
const jwt = require("jsonwebtoken");

const partitioned = process.env.AUTH_COOKIE_MODE === "partitioned";
const cookieOptions = {
    httpOnly: true,
    secure: partitioned || process.env.NODE_ENV === "production",
    sameSite: partitioned ? "none" : "lax",
    partitioned,
    path: "/"
};

function generateToken(userId) {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "1d"
        }
    );
}

function sendToken(res, userId) {
    const token = generateToken(userId);

    res.cookie("token", token, {
        ...cookieOptions,
        maxAge: 24 * 60 * 60 * 1000
    });
}

module.exports = {
    generateToken,
    sendToken,
    cookieOptions
};
