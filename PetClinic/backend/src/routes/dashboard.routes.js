const { Router } = require("express");
const prisma = require("../config/database");
const { protect } = require("../middleware/auth.middleware");
const { petScope, appointmentScope, activeStatuses } = require("../utils/clinic");
const { remindersFor } = require("../services/reminders");

const router = Router();
const statusNames = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"];
const monthLabel = new Intl.DateTimeFormat("en", { month: "short", year: "2-digit", timeZone: "UTC" });

function statsFor(user, pets, appointments) {
    const countPets = prisma.pet.count({ where: pets });
    const countActive = prisma.appointment.count({ where: { ...appointments, status: { in: activeStatuses } } });
    if (user.role === "OWNER") return [
        ["My pets", countPets],
        ["Active appointments", countActive],
        ["Medical records", prisma.medicalRecord.count({ where: { pet: pets } })],
        ["Vaccines due", remindersFor(user.id).then(items => items.length)]
    ];
    if (user.role === "VET") return [
        ["My patients", countPets],
        ["Active appointments", countActive],
        ["Completed visits", prisma.appointment.count({ where: { ...appointments, status: "COMPLETED" } })],
        ["Records written", prisma.medicalRecord.count({ where: { veterinarian: { userId: user.id } } })]
    ];
    return [
        ["Active users", prisma.user.count({ where: { disabledAt: null } })],
        ["Active veterinarians", prisma.veterinarian.count({ where: { active: true, user: { disabledAt: null } } })],
        ["Registered pets", countPets],
        ["Active appointments", countActive]
    ];
}

router.get("/", protect, async (req, res) => {
    const where = appointmentScope(req.user);
    const now = new Date();
    const monthStarts = Array.from({ length: 7 }, (_, index) =>
        new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + index - 5, 1))
    );
    const stats = statsFor(req.user, { ...petScope(req.user), archivedAt: null }, where);
    const [statistics, counts, monthly] = await Promise.all([
        Promise.all(stats.map(async ([label, value]) => ({ label, value: await value }))),
        prisma.appointment.groupBy({ by: ["status"], where, _count: { _all: true } }),
        Promise.all(monthStarts.slice(0, 6).map(async (month, index) => ({
            month: monthLabel.format(month),
            count: await prisma.appointment.count({
                where: { ...where, startsAt: { gte: month, lt: monthStarts[index + 1] } }
            })
        })))
    ]);
    res.json({
        statistics,
        byStatus: statusNames.map(status => ({
            status, count: counts.find(row => row.status === status)?._count._all ?? 0
        })),
        monthly
    });
});

module.exports = router;
