const prisma = require("../config/database");
const { todayUtc } = require("../utils/clinic");

async function remindersFor(userId) {
    const today = todayUtc();
    const horizon = new Date(today.getTime() + 30 * 86400000);
    return prisma.$queryRaw`
        WITH latest AS (
            SELECT DISTINCT ON (v."petId", v."vaccineKey")
                v.id, v.vaccine, v."petId", v."nextDueOn" AS "dueOn", p.name AS "petName"
            FROM vaccinations v JOIN pets p ON p.id = v."petId"
            WHERE p."ownerId" = ${userId} AND p."archivedAt" IS NULL
            ORDER BY v."petId", v."vaccineKey", v."administeredOn" DESC, v.id DESC
        ), due AS (
            SELECT *, (CASE WHEN "dueOn" < ${today}::date THEN 'OVERDUE' ELSE 'UPCOMING' END)::"ReminderState" AS state
            FROM latest WHERE "dueOn" <= ${horizon}::date
        )
        SELECT due.*, (r."userId" IS NOT NULL) AS read
        FROM due LEFT JOIN reminder_reads r ON r."userId" = ${userId} AND r."vaccinationId" = due.id
            AND r."dueOn" = due."dueOn" AND r.state = due.state
        ORDER BY due."dueOn", due.id
    `;
}

module.exports = { remindersFor };
