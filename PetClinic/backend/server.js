
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./src/routes/auth.routes");
const userRoutes = require("./src/routes/user.routes");
const prisma = require("./src/config/database");
const { clinicErrorHandler } = require("./src/utils/clinic");

const app = express();

const CLIENT_URL =
    process.env.CLIENT_URL || "http://localhost:5174";

const PORT = process.env.PORT || 5000;

if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);

// Middleware

app.use(cors({
    origin: CLIENT_URL,
    credentials: true
}));

app.use(express.json());

app.use(cookieParser());

// Origin validation

app.use((req, res, next) => {
    const origin = req.get("origin");
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (!safeMethods.includes(req.method) &&
        ((origin && origin !== CLIENT_URL)
            || (!origin && req.cookies.token && process.env.AUTH_COOKIE_MODE === "partitioned"))) {

        return res.status(403).json({
            message: "Invalid request origin."
        });
    }

    next();
});

// Authentication Routes

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/pets/:petId", require("./src/routes/care.routes"));
app.use("/api/v1/pets", require("./src/routes/pet.routes"));
app.use("/api/v1/veterinarians", require("./src/routes/veterinarian.routes"));
app.use("/api/v1/appointments", require("./src/routes/appointment.routes"));
app.use("/api/v1/notifications", require("./src/routes/notification.routes"));
app.use("/api/v1/dashboard", require("./src/routes/dashboard.routes"));
app.use("/api/v1/admin", require("./src/routes/admin.routes"));

// Main Route

app.get("/", (req, res) => {
    res.json({
        message: "PetClinic Backend is running"
    });
});

// Health Check

app.get("/api/v1/health", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.json({
            status: "OK",
            application: "PetClinic",
            database: "Connected"
        });

    } catch (error) {
        res.status(503).json({
            status: "ERROR",
            database: "Disconnected"
        });
    }
});

// Not Found

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found."
    });
});

app.use(clinicErrorHandler);

async function startServer() {
    try {
        if (!process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32) {
            throw new Error("JWT_SECRET is missing or too short.");
        }

        await prisma.$connect();

        console.log("PostgreSQL connected successfully");

        app.listen(PORT, error => {
            if (error) {
                console.error("Server could not bind port " + PORT + ":", error.message);
                process.exitCode = 1;
                void prisma.$disconnect();
                return;
            }
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

if (require.main === module) startServer();

module.exports = app;
