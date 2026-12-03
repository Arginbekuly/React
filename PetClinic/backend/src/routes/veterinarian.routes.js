const { Router } = require("express");
const { z } = require("zod");
const prisma = require("../config/database");
const { id, pageQuery, paginate, parse, found, vetSummary } = require("../utils/clinic");

const router = Router();
const published = { active: true, user: { role: "VET", disabledAt: null } };
const select = { ...vetSummary, bio: true };

router.get("/", async (req, res) => {
    const query = parse(pageQuery.extend({ q: z.string().trim().max(100).optional() }), req.query);
    const match = { contains: query.q, mode: "insensitive" };
    res.json(await paginate(prisma.veterinarian, query, {
        where: { ...published, OR: query.q ? [{ specialty: match }, { user: { fullName: match } }] : undefined },
        select, orderBy: [{ user: { fullName: "asc" } }, { id: "asc" }]
    }));
});

router.get("/:id", async (req, res) => {
    res.json(found(await prisma.veterinarian.findFirst({
        where: { ...published, id: parse(id, req.params.id) }, select
    }), "Veterinarian not found."));
});

module.exports = router;
