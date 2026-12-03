const { Router } = require("express");
const prisma = require("../config/database");
const { protect, authorize } = require("../middleware/auth.middleware");
const { id, parse, found } = require("../utils/clinic");
const { remindersFor } = require("../services/reminders");

const router = Router();
router.use(protect, authorize("OWNER"));

router.get("/", async (req, res) => {
    const [items, notifications] = await Promise.all([
        remindersFor(req.user.id),
        prisma.appointmentNotification.findMany({
            where: { appointment: { pet: { ownerId: req.user.id } } },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            select: {
                id: true, appointmentId: true, status: true, createdAt: true, readAt: true,
                appointment: {
                    select: {
                        startsAt: true, pet: { select: { name: true } },
                        veterinarian: { select: { user: { select: { fullName: true } } } }
                    }
                }
            }
        })
    ]);
    const appointments = notifications.map(({ appointment, readAt, ...notice }) => ({
        ...notice, startsAt: appointment.startsAt, petName: appointment.pet.name,
        veterinarian: appointment.veterinarian.user.fullName, read: Boolean(readAt)
    }));
    res.set("Cache-Control", "private, no-store");
    res.json({ items, appointments, unread: [...items, ...appointments].filter(item => !item.read).length });
});

router.patch("/appointments/:id/read", async (req, res) => {
    const where = {
        id: parse(id, req.params.id), appointment: { pet: { ownerId: req.user.id } }
    };
    found(await prisma.appointmentNotification.findFirst({ where, select: { id: true } }),
        "Notification not found.");
    await prisma.appointmentNotification.updateMany({
        where: { ...where, readAt: null }, data: { readAt: new Date() }
    });
    res.sendStatus(204);
});

router.patch("/:id/read", async (req, res) => {
    const vaccinationId = parse(id, req.params.id);
    const items = await remindersFor(req.user.id);
    const reminder = found(items.find(item => item.id === vaccinationId), "Reminder not found.");
    const data = { userId: req.user.id, vaccinationId, dueOn: reminder.dueOn, state: reminder.state };
    await prisma.reminderRead.upsert({
        where: { userId_vaccinationId_dueOn_state: data }, create: data, update: {}
    });
    res.sendStatus(204);
});

module.exports = router;
