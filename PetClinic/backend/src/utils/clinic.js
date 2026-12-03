const { z } = require("zod");

const id = z.coerce.number().int().min(1).max(2147483647);
const date = z.iso.date().transform(value => new Date(value + "T00:00:00Z"));
const species = z.enum(["DOG", "CAT", "RABBIT", "BIRD", "OTHER"]);
const gender = z.enum(["MALE", "FEMALE", "UNKNOWN"]);
const activeStatuses = ["PENDING", "CONFIRMED"];
const careStatuses = ["CONFIRMED", "COMPLETED"];
const petSummary = { id: true, name: true, species: true, archivedAt: true };
const petProfile = {
    id: true, ownerId: true, name: true, species: true, breed: true, gender: true,
    birthDate: true, weightKg: true, notes: true
};
const vetSummary = {
    id: true, specialty: true, user: { select: { fullName: true } }
};
const publicUser = { id: true, fullName: true, email: true, role: true, disabledAt: true };
const pageQuery = z.object({
    page: z.coerce.number().int().min(1).max(100000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(12)
});

class ClinicError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function parse(schema, input) {
    const result = schema.safeParse(input);
    if (!result.success) {
        const { path, message } = result.error.issues[0];
        throw new ClinicError(400, path.length ? path.join(".") + ": " + message : message);
    }
    return result.data;
}

function found(value, message = "Resource not found.") {
    if (!value) throw new ClinicError(404, message);
    return value;
}

function todayUtc() {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function petScope(user) {
    if (user.role === "OWNER") return { ownerId: user.id };
    if (user.role === "VET") {
        return { appointments: { some: {
            veterinarian: { userId: user.id },
            status: { in: careStatuses }
        } } };
    }
    return {};
}

function appointmentScope(user) {
    if (user.role === "OWNER") return { pet: { ownerId: user.id } };
    if (user.role === "VET") return { veterinarian: { userId: user.id } };
    return {};
}

const appointmentTransitions = {
    PENDING: {
        OWNER: ["CANCELLED"], VET: ["CONFIRMED", "REJECTED", "CANCELLED"],
        ADMIN: ["CONFIRMED", "REJECTED", "CANCELLED"]
    },
    CONFIRMED: {
        OWNER: ["CANCELLED"], VET: ["COMPLETED", "CANCELLED"],
        ADMIN: ["COMPLETED", "CANCELLED"]
    }
};

function allowedStatuses(appointment, role) {
    const now = new Date();
    return (appointmentTransitions[appointment.status]?.[role] ?? []).filter(status => {
        if (status === "COMPLETED") return appointment.startsAt <= now;
        if (status === "CONFIRMED" || role === "OWNER") return appointment.startsAt > now;
        return true;
    });
}

async function paginate(model, query, options) {
    const { page, limit } = query;
    const [items, total] = await Promise.all([
        model.findMany({ ...options, skip: (page - 1) * limit, take: limit }),
        model.count({ where: options.where })
    ]);
    return { items, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) };
}

function clinicErrorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);
    if (error instanceof ClinicError) return res.status(error.status).json({ message: error.message });
    if (error.code === "P2002" || error.code === "P2034") {
        return res.status(409).json({ message: "This change conflicts with existing data. Refresh and try again." });
    }
    if (error.code === "P2025") return res.status(404).json({ message: "Resource not found." });
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON request." });
    }
    console.error(error);
    return res.status(500).json({ message: "Internal server error." });
}

module.exports = {
    id, date, species, gender, activeStatuses, careStatuses, petSummary, petProfile, vetSummary, publicUser,
    pageQuery, ClinicError, parse, found, todayUtc, petScope, appointmentScope, allowedStatuses,
    paginate, clinicErrorHandler
};
