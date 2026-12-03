const { Router } = require("express");
const { z } = require("zod");
const prisma = require("../config/database");
const { protect, authorize } = require("../middleware/auth.middleware");
const {
    id, publicUser, activeStatuses, pageQuery, ClinicError, parse, found, paginate
} = require("../utils/clinic");

const router = Router();
router.use(protect, authorize("ADMIN"));

const roles = z.enum(["OWNER", "VET", "ADMIN"]);
const userQuery = pageQuery.extend({
    q: z.string().trim().max(100).optional(),
    role: roles.optional(),
    availableVet: z.enum(["true"]).optional()
});
const userChange = z.object({
    fullName: z.string().trim().min(2).max(100),
    role: roles,
    enabled: z.boolean()
}).strict();
const vetFields = z.object({
    specialty: z.string().trim().min(2).max(100),
    bio: z.string().trim().min(5).max(2000),
    active: z.boolean().default(true)
}).strict();
const vetSelect = {
    id: true, userId: true, specialty: true, bio: true, active: true,
    user: { select: publicUser }
};
const inProgress = { status: { in: activeStatuses } };

router.get("/users", async (req, res) => {
    const query = parse(userQuery, req.query);
    res.json(await paginate(prisma.user, query, {
        where: {
            role: query.availableVet ? "VET" : query.role,
            disabledAt: query.availableVet ? null : undefined,
            veterinarian: query.availableVet ? { is: null } : undefined,
            OR: query.q ? ["fullName", "email"].map(field => ({
                [field]: { contains: query.q, mode: "insensitive" }
            })) : undefined
        },
        select: publicUser, orderBy: { id: "asc" }
    }));
});

router.patch("/users/:id", async (req, res) => {
    const userId = parse(id, req.params.id);
    const { fullName, role, enabled } = parse(userChange, req.body);
    const user = await prisma.$transaction(async tx => {
        const current = found(await tx.user.findUnique({
            where: { id: userId }, select: { ...publicUser, veterinarian: { select: { active: true } } }
        }), "User not found.");
        if (req.user.id === userId && (role !== "ADMIN" || !enabled)) {
            throw new ClinicError(409, "You cannot change your own access.");
        }
        if (current.veterinarian?.active && (role !== "VET" || !enabled)) {
            throw new ClinicError(409, "Deactivate this veterinarian's public profile first.");
        }
        if (current.role === "OWNER" && role !== "OWNER" && await tx.pet.count({
            where: { ownerId: userId, archivedAt: null }
        })) {
            throw new ClinicError(409, "This owner still has active pets.");
        }
        if ((!enabled || role !== current.role) && await tx.appointment.count({
            where: { ...inProgress, OR: [{ pet: { ownerId: userId } }, { veterinarian: { userId } }] }
        })) {
            throw new ClinicError(409, "Resolve this user's active appointments first.");
        }
        return tx.user.update({
            where: { id: userId },
            data: { fullName, role, disabledAt: enabled ? null : (current.disabledAt ?? new Date()) },
            select: publicUser
        });
    }, { isolationLevel: "Serializable" });
    res.json(user);
});

router.get("/veterinarians", async (req, res) => {
    res.json(await paginate(prisma.veterinarian, parse(pageQuery, req.query), {
        select: vetSelect, orderBy: { id: "asc" }
    }));
});

router.post("/veterinarians", async (req, res) => {
    const { userId, ...data } = parse(vetFields.extend({ userId: id }), req.body);
    const vet = await prisma.$transaction(async tx => {
        found(await tx.user.findFirst({ where: { id: userId, role: "VET", disabledAt: null } }),
            "Select an active user with the VET role.");
        return tx.veterinarian.create({ data: { ...data, userId }, select: vetSelect });
    }, { isolationLevel: "Serializable" });
    res.status(201).json(vet);
});

async function changeVet(vetId, data) {
    return prisma.$transaction(async tx => {
        const vet = found(await tx.veterinarian.findUnique({
            where: { id: vetId }, select: vetSelect
        }), "Veterinarian not found.");
        if (data.active && (vet.user.disabledAt || vet.user.role !== "VET")) {
            throw new ClinicError(409, "The linked user must be active and have the VET role.");
        }
        if (!data.active && await tx.appointment.count({ where: { ...inProgress, veterinarianId: vetId } })) {
            throw new ClinicError(409, "Resolve active appointments before deactivating this veterinarian.");
        }
        return tx.veterinarian.update({ where: { id: vetId }, data, select: vetSelect });
    }, { isolationLevel: "Serializable" });
}

router.put("/veterinarians/:id", async (req, res) => {
    res.json(await changeVet(parse(id, req.params.id), parse(vetFields, req.body)));
});

router.delete("/veterinarians/:id", async (req, res) => {
    await changeVet(parse(id, req.params.id), { active: false });
    res.sendStatus(204);
});

module.exports = router;
