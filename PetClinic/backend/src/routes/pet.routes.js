const { Router } = require("express");
const { z } = require("zod");
const prisma = require("../config/database");
const { protect, authorize } = require("../middleware/auth.middleware");
const {
    id, date, species, gender, activeStatuses, pageQuery, ClinicError, found, parse,
    todayUtc, petScope, petProfile, paginate
} = require("../utils/clinic");

const router = Router();
const filters = pageQuery.extend({
    sort: z.enum(["id", "name", "birthDate", "weightKg"]).default("id"),
    order: z.enum(["asc", "desc"]).default("asc"),
    q: z.string().trim().max(100).optional(),
    species: species.optional(),
    breed: z.string().trim().max(80).optional(),
    gender: gender.optional(),
    ageMin: z.coerce.number().int().min(0).max(150).optional(),
    ageMax: z.coerce.number().int().min(0).max(150).optional(),
    weightMin: z.coerce.number().min(0).max(2000).optional(),
    weightMax: z.coerce.number().min(0).max(2000).optional()
}).refine(query => (query.ageMin ?? 0) <= (query.ageMax ?? 150), "Invalid age range.")
    .refine(query => (query.weightMin ?? 0) <= (query.weightMax ?? 2000), "Invalid weight range.");

const petData = z.object({
    name: z.string().trim().min(1).max(80),
    species,
    breed: z.string().trim().min(1).max(80),
    gender,
    birthDate: date.refine(value => value <= todayUtc(), "Birth date cannot be in the future."),
    weightKg: z.number().positive().max(2000),
    notes: z.string().trim().max(2000).optional()
}).strict();

function yearsAgo(years) {
    const today = todayUtc();
    const year = today.getUTCFullYear() - years;
    const month = today.getUTCMonth();
    const maxDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return new Date(Date.UTC(year, month, Math.min(today.getUTCDate(), maxDay)));
}

router.use(protect);

router.get("/", async (req, res) => {
    const query = parse(filters, req.query);
    const where = {
        ...petScope(req.user), archivedAt: null, species: query.species, gender: query.gender,
        breed: query.breed ? { contains: query.breed, mode: "insensitive" } : undefined,
        OR: query.q ? ["name", "breed"].map(field => ({
            [field]: { contains: query.q, mode: "insensitive" }
        })) : undefined,
        birthDate: {
            lte: query.ageMin !== undefined ? yearsAgo(query.ageMin) : undefined,
            gt: query.ageMax !== undefined ? yearsAgo(query.ageMax + 1) : undefined
        },
        weightKg: { gte: query.weightMin, lte: query.weightMax }
    };
    const orderBy = [{ [query.sort]: query.order }];
    if (query.sort !== "id") orderBy.push({ id: "asc" });
    res.json(await paginate(prisma.pet, query, { where, select: petProfile, orderBy }));
});

router.get("/:id", async (req, res) => {
    const pet = await prisma.pet.findFirst({
        where: { ...petScope(req.user), id: parse(id, req.params.id), archivedAt: null },
        select: petProfile
    });
    res.json(found(pet, "Pet not found."));
});

router.post("/", authorize("OWNER"), async (req, res) => {
    const pet = await prisma.pet.create({
        data: { ...parse(petData, req.body), ownerId: req.user.id },
        select: petProfile
    });
    res.status(201).json(pet);
});

router.put("/:id", authorize("OWNER"), async (req, res) => {
    const pet = await prisma.pet.update({
        where: { id: parse(id, req.params.id), ownerId: req.user.id, archivedAt: null },
        data: parse(petData, req.body),
        select: petProfile
    });
    res.json(pet);
});

router.delete("/:id", authorize("OWNER"), async (req, res) => {
    const petId = parse(id, req.params.id);
    await prisma.$transaction(async tx => {
        const pet = await tx.pet.update({
            where: { id: petId, ownerId: req.user.id, archivedAt: null },
            data: { archivedAt: new Date() }
        });
        const active = await tx.appointment.count({ where: { petId: pet.id, status: { in: activeStatuses } } });
        if (active) throw new ClinicError(409, "Resolve this pet's active appointments before removing it.");
    }, { isolationLevel: "Serializable" });
    res.sendStatus(204);
});

module.exports = router;
