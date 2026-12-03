const jwt = require("jsonwebtoken");
const prisma = require("../config/database");

async function protect(req, res, next) {

    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            message: "Authentication required."
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );
    } catch {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }

    try {
        const user = await prisma.user.findUnique({
            where: {
                id: decoded.userId
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                disabledAt: true
            }
        });

        if (!user || user.disabledAt) {
            return res.status(401).json({
                message: "User not found."
            });
        }

        const { disabledAt, ...activeUser } = user;
        req.user = activeUser;

        next();

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}

function authorize(...roles) {
    return (req, res, next) => {

        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied."
            });
        }

        next();
    };
}

module.exports = {
    protect,
    authorize
};
