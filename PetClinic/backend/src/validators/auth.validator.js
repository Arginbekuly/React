const { z } = require("zod");

const registerSchema = z.object({
    fullName: z.string().trim().min(2).max(100),

    email: z.string().trim().email().max(150)
        .transform(value => value.toLowerCase()),

    password: z.string()
        .min(8, "Password must contain at least 8 characters.")
        .regex(/\d/, "Password must contain a number.")
        .regex(/[^A-Za-z0-9\s]/, "Password must contain a special character.")
        .refine(value => Buffer.byteLength(value, "utf8") <= 72,
            "Password is too long."),

    confirmPassword: z.string()

}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"]
});

const loginSchema = z.object({
    email: z.string().trim().email().max(150)
        .transform(value => value.toLowerCase()),

    password: z.string().min(1)
        .refine(value => Buffer.byteLength(value, "utf8") <= 72,
            "Password is too long.")
});

module.exports = {
    registerSchema,
    loginSchema
};