const { Router } = require("express");
const { z } = require("zod");
const prisma = require("../config/database");
const { protect, authorize } = require("../middleware/auth.middleware");
const { careTimeline } = require("../services/careTimeline");
const {
    id, date, ClinicError, parse, found, todayUtc, petScope, petProfile, vetSummary, pageQuery, paginate
} = require("../utils/clinic");

const router = Router({ mergeParams: true });
const include = { veterinarian: { select: { ...vetSummary, userId: true } } };
const pastDate = date.refine(value => value <= todayUtc(), "The date cannot be in the future.");
const recordData = z.object({
    visitDate: pastDate,
    diagnosis: z.string().trim().min(2).max(300),
    treatment: z.string().trim().min(2).max(1000),
    notes: z.string().trim().max(2000).nullable().optional()
}).strict();
const vaccinationData = z.object({
    vaccine: z.string().trim().min(2).max(100),
    administeredOn: pastDate,
    nextDueOn: date.nullable().optional()
}).strict().refine(
    value => !value.nextDueOn || value.nextDueOn > value.administeredOn,
    { path: ["nextDueOn"], message: "Next dose must be after the administered date." }
);

async function accessiblePet(db, req) {
    return found(await db.pet.findFirst({
        where: { ...petScope(req.user), id: parse(id, req.params.petId), archivedAt: null },
        select: { id: true, birthDate: true }
    }), "Pet not found.");
}

async function careWrite(req, write) {
    return prisma.$transaction(async tx => {
        const pet = await accessiblePet(tx, req);
        const veterinarian = found(await tx.veterinarian.findUnique({
            where: { userId: req.user.id }, select: { id: true }
        }), "Veterinarian profile not found.");
        return write(tx, pet, veterinarian.id);
    }, { isolationLevel: "Serializable" });
}

function checkBirth(dateOfCare, pet) {
    if (dateOfCare < pet.birthDate) throw new ClinicError(400, "Care date cannot be before birth.");
}

router.use(protect);

router.get("/timeline", async (req, res) => {
    const query = parse(pageQuery, req.query);
    const pet = await accessiblePet(prisma, req);
    res.set("Cache-Control", "private, no-store");
    res.json(await careTimeline(pet.id, req.user, query));
});

router.get("/passport", async (req, res) => {
    const result = await prisma.pet.findFirst({
        where: { ...petScope(req.user), id: parse(id, req.params.petId), archivedAt: null },
        select: {
            ...petProfile,
            vaccinations: {
                orderBy: [{ administeredOn: "desc" }, { id: "desc" }],
                select: {
                    id: true, vaccine: true, vaccineKey: true, administeredOn: true, nextDueOn: true,
                    veterinarian: { select: { user: { select: { fullName: true } } } }
                }
            }
        }
    });
    const { vaccinations, ...pet } = found(result, "Pet not found.");
    const latest = new Map();
    for (const dose of vaccinations) {
        if (!latest.has(dose.vaccineKey)) latest.set(dose.vaccineKey, dose);
    }
    res.set("Cache-Control", "private, no-store");
    res.json({
        pet,
        nextDoses: [...latest.values()].filter(dose => dose.nextDueOn)
            .map(({ vaccine, nextDueOn }) => ({ vaccine, nextDueOn }))
            .sort((first, second) => first.nextDueOn - second.nextDueOn),
        vaccinations: vaccinations.map(({ id, vaccine, administeredOn, veterinarian }) => ({
            id, vaccine, administeredOn, veterinarian: veterinarian.user.fullName
        }))
    });
});

router.get("/medical-records", async (req, res) => {
    const pet = await accessiblePet(prisma, req);
    res.json(await paginate(prisma.medicalRecord, parse(pageQuery, req.query), {
        where: { petId: pet.id }, include, orderBy: [{ visitDate: "desc" }, { id: "desc" }]
    }));
});

router.get("/vaccinations", async (req, res) => {
    const pet = await accessiblePet(prisma, req);
    res.json(await paginate(prisma.vaccination, parse(pageQuery, req.query), {
        where: { petId: pet.id }, include, orderBy: [{ administeredOn: "desc" }, { id: "desc" }]
    }));
});

router.post("/medical-records", authorize("VET"), async (req, res) => {
    const data = parse(recordData, req.body);
    const record = await careWrite(req, (tx, pet, veterinarianId) => {
        checkBirth(data.visitDate, pet);
        return tx.medicalRecord.create({ data: { ...data, petId: pet.id, veterinarianId }, include });
    });
    res.status(201).json(record);
});

router.put("/medical-records/:recordId", authorize("VET"), async (req, res) => {
    const data = parse(recordData, req.body);
    const recordId = parse(id, req.params.recordId);
    const record = await careWrite(req, (tx, pet, veterinarianId) => {
        checkBirth(data.visitDate, pet);
        return tx.medicalRecord.update({
            where: { id: recordId, petId: pet.id, veterinarianId }, data, include
        });
    });
    res.json(record);
});

router.post("/vaccinations", authorize("VET"), async (req, res) => {
    const data = parse(vaccinationData, req.body);
    const vaccination = await careWrite(req, (tx, pet, veterinarianId) => {
        checkBirth(data.administeredOn, pet);
        return tx.vaccination.create({
            data: { ...data, vaccineKey: data.vaccine.replace(/\s+/g, " ").toLowerCase(), petId: pet.id, veterinarianId },
            include
        });
    });
    res.status(201).json(vaccination);
});

module.exports = router;
