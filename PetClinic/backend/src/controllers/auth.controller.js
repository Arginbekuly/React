const bcrypt = require("bcryptjs");
const prisma = require("../config/database");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);
const {
    registerSchema,
    loginSchema
} = require("../validators/auth.validator");

const {
    sendToken,
    cookieOptions
} = require("../utils/jwt");

const publicUser = {
    id: true,
    fullName: true,
    email: true,
    role: true
};

async function register(req, res) {
    try {
        const result = registerSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { fullName, email, password } = result.data;

        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                fullName,
                email,
                passwordHash,
                role: "OWNER"
            },
            select: publicUser
        });

        sendToken(res, user.id);

        return res.status(201).json({
            message: "Account created successfully.",
            user
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}

async function login(req, res) {
    try {
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            });
        }

        const { email, password } = result.data;

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user || user.disabledAt || !user.passwordHash) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isValid = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        sendToken(res, user.id);

        return res.status(200).json({
            message: "Login successful.",
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}

function logout(req, res) {
    res.clearCookie("token", cookieOptions);

    return res.status(200).json({
        message: "Logged out successfully."
    });
}

function getMe(req, res) {
    return res.status(200).json({
        user: req.user
    });
}

async function googleLogin(req, res) {

    const { credential } = req.body;

    if (!credential || typeof credential !== "string") {
        return res.status(400).json({
            message: "Google credential is required."
        });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
        return res.status(503).json({
            message: "Google authentication is not configured."
        });
    }

    let payload;

    try {

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        payload = ticket.getPayload();

    } catch {

        return res.status(401).json({
            message: "Invalid Google credential."
        });

    }

    if (!payload?.email_verified || !payload.sub || !payload.email) {
        return res.status(401).json({
            message: "Google account could not be verified."
        });
    }

    try {

        const googleId = payload.sub;
        const email = payload.email.toLowerCase();
        const fullName = payload.name || email.split("@")[0];

        let user = await prisma.user.findUnique({
            where: { googleId },
            select: { ...publicUser, disabledAt: true }
        });

        if (user?.disabledAt) {
            return res.status(401).json({ message: "Account is disabled." });
        }

        if (!user) {

            const existingUser = await prisma.user.findUnique({
                where: { email }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "This email is already registered. Please sign in using your existing method."
                });
            }

            user = await prisma.user.create({
                data: {
                    fullName,
                    email,
                    googleId,
                    role: "OWNER"
                },
                select: publicUser
            });

        }

        sendToken(res, user.id);

        return res.status(200).json({
            message: "Google authentication successful.",
            user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
        });

    } catch (error) {

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Account already exists. Please try again."
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });

    }
}

module.exports = {
    register,
    login,
    logout,
    getMe,
    googleLogin
};
