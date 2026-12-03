const { Router } = require("express");
const { z } = require("zod");
const prisma = require("../config/database");
const { protect, authorize } = require("../middleware/auth.middleware");
const {
    id, petSummary, vetSummary, activeStatuses, appointmentScope, allowedStatuses,
    pageQuery, paginate, parse, found, ClinicError
} = require("../utils/clinic");

const router = Router();
const statuses = z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"]);
const querySchema = pageQuery.extend({ status: statuses.optional(), sort: z.enum(["recent"]).optional(), appointmentId: id.optional() });
const includes = { pet: { select: petSummary }, veterinarian: { select: vetSummary } };
const slotDuration = 30 * 60000;
const timestamp = z.iso.datetime({ offset: true }).transform(value => new Date(value));
const availabilityQuery = z.object({ petId: id, veterinarianId: id, from: timestamp, to: timestamp })
    .refine(({ from, to }) => to > from && to - from <= 26 * 3600000, "Choose one calendar day.");
const booking = z.object({
    petId: id,
    veterinarianId: id,
    startsAt: timestamp
        .refine(value => value > new Date(), "Choose a future appointment.")
        .refine(value => value.getTime() % slotDuration === 0, "Choose a 30-minute slot."),
    reason: z.string().trim().min(3).max(500)
}).strict();

router.use(protect);

function findOwnedPet(db, petId, userId) {
    return db.pet.findFirst({
        where: { id: petId, ownerId: userId, archivedAt: null }, select: { id: true }
    });
}

function findBookableVeterinarian(db, veterinarianId) {
    return db.veterinarian.findFirst({
        where: { id: veterinarianId, active: true, user: { role: "VET", disabledAt: null } },
        select: { id: true }
    });
}

function busySlots({ petId, veterinarianId }) {
    return {
        status: { in: activeStatuses },
        OR: [{ veterinarianId }, { petId }]
    };
}

router.get("/availability", authorize("OWNER"), async (req, res) => {
    const query = parse(availabilityQuery, req.query);
    const [pet, vet] = await Promise.all([
        findOwnedPet(prisma, query.petId, req.user.id),
        findBookableVeterinarian(prisma, query.veterinarianId)
    ]);
    found(pet, "Pet not found.");
    found(vet, "Veterinarian is unavailable.");
    const appointments = await prisma.appointment.findMany({
        where: { ...busySlots(query), startsAt: { gte: query.from, lt: query.to } },
        select: { startsAt: true }
    });
    const busy = new Set(appointments.map(item => item.startsAt.getTime()));
    const now = Date.now();
    const slots = [];
    for (let time = Math.ceil(query.from.getTime() / slotDuration) * slotDuration;
        time < query.to.getTime(); time += slotDuration) {
        slots.push({
            startsAt: new Date(time),
            state: time <= now ? "PAST" : busy.has(time) ? "BOOKED" : "AVAILABLE"
        });
    }
    res.json({ slots });
});

router.get("/", async (req, res) => {
    const query = parse(querySchema, req.query);
    const result = await paginate(prisma.appointment, query, {
        where: { ...appointmentScope(req.user), id: query.appointmentId, status: query.status },
        include: includes,
        orderBy: [query.sort === "recent" ? { createdAt: "desc" } : { startsAt: "desc" }, { id: "desc" }]
    });
    res.json({ ...result, items: result.items.map(item => ({
        ...item, allowedStatuses: allowedStatuses(item, req.user.role)
    })) });
});

router.post("/", authorize("OWNER"), async (req, res) => {
    const data = parse(booking, req.body);
    const appointment = await prisma.$transaction(async tx => {
        found(await findOwnedPet(tx, data.petId, req.user.id), "Pet not found.");
        found(await findBookableVeterinarian(tx, data.veterinarianId), "Veterinarian is unavailable.");
        const taken = await tx.appointment.findFirst({
            where: { ...busySlots(data), startsAt: data.startsAt },
            select: { id: true }
        });
        if (taken) throw new ClinicError(409, "This time slot is already booked.");
        return tx.appointment.create({ data, include: includes });
    }, { isolationLevel: "Serializable" });
    res.status(201).json(appointment);
});

router.patch("/:id/status", async (req, res) => {
    const appointmentId = parse(id, req.params.id);
    const { status } = parse(z.object({ status: statuses }).strict(), req.body);
    const scope = appointmentScope(req.user);
    const current = found(await prisma.appointment.findFirst({
        where: { ...scope, id: appointmentId }
    }), "Appointment not found.");
    if (!allowedStatuses(current, req.user.role).includes(status)) {
        throw new ClinicError(409, "This status change is unavailable.");
    }
    await prisma.$transaction(async tx => {
        const result = await tx.appointment.updateMany({
            where: { ...scope, id: appointmentId, status: current.status }, data: { status }
        });
        if (!result.count) throw new ClinicError(409, "The appointment changed. Refresh and try again.");
        if (req.user.role !== "OWNER") {
            await tx.appointmentNotification.create({ data: { appointmentId, status } });
        }
    });
    res.json({ id: appointmentId, status });
});

module.exports = router;
