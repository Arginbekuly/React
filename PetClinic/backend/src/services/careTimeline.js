const prisma = require("../config/database");

async function careTimeline(petId, user, { page, limit }) {
    const vetUserId = user.role === "VET" ? user.id : null;
    const [result] = await prisma.$queryRaw`
        WITH entries AS (
            SELECT a.id, 'APPOINTMENT' AS kind, a."startsAt" AS "occurredAt",
                a.reason AS title, NULL::text AS details, a.status::text AS status,
                NULL::timestamp AS "nextDueOn", a."veterinarianId"
            FROM appointments a
            JOIN veterinarians v ON v.id = a."veterinarianId"
            WHERE a."petId" = ${petId}
                AND (${vetUserId}::integer IS NULL OR v."userId" = ${vetUserId}::integer)
            UNION ALL
            SELECT m.id, 'MEDICAL_RECORD', m."visitDate"::timestamp, m.diagnosis, m.treatment,
                NULL::text, NULL::timestamp, m."veterinarianId"
            FROM medical_records m WHERE m."petId" = ${petId}
            UNION ALL
            SELECT vac.id, 'VACCINATION', vac."administeredOn"::timestamp, vac.vaccine, NULL::text,
                NULL::text, CASE WHEN row_number() OVER (
                    PARTITION BY vac."vaccineKey" ORDER BY vac."administeredOn" DESC, vac.id DESC
                ) = 1 THEN vac."nextDueOn"::timestamp END, vac."veterinarianId"
            FROM vaccinations vac WHERE vac."petId" = ${petId}
        ), selected AS (
            SELECT e.id, e.kind, e."occurredAt" AT TIME ZONE 'UTC' AS "occurredAt",
                e.title, e.details, e.status, e."nextDueOn" AT TIME ZONE 'UTC' AS "nextDueOn",
                u."fullName" AS veterinarian
            FROM entries e JOIN veterinarians v ON v.id = e."veterinarianId"
            JOIN users u ON u.id = v."userId"
            ORDER BY e."occurredAt" DESC, e.kind, e.id DESC
            LIMIT ${limit} OFFSET ${(page - 1) * limit}
        )
        SELECT (SELECT count(*)::integer FROM entries) AS total,
            COALESCE(jsonb_agg(to_jsonb(s) ORDER BY s."occurredAt" DESC, s.kind, s.id DESC),
                '[]'::jsonb) AS items
        FROM selected s
    `;
    return { ...result, page, limit, pages: Math.max(1, Math.ceil(result.total / limit)) };
}

module.exports = { careTimeline };
