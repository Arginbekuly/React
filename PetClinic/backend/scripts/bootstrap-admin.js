require("dotenv").config();
const prisma = require("../src/config/database");

async function main() {
    const email = process.argv[2]?.trim().toLowerCase();
    if (!email) throw new Error("Usage: npm run admin:bootstrap -- registered@example.com");
    await prisma.$transaction(async tx => {
        const user = await tx.user.findUnique({
            where: { email }, include: { _count: { select: { pets: true } }, veterinarian: true }
        });
        if (!user || user.disabledAt || (!user.passwordHash && !user.googleId)) {
            throw new Error("Use an existing active account with a sign-in method.");
        }
        if (user.role === "ADMIN") return;
        if (await tx.user.count({ where: { role: "ADMIN", disabledAt: null } })) {
            throw new Error("An active administrator already exists. Use the Admin panel.");
        }
        if (user._count.pets || user.veterinarian) throw new Error("Use a separate account without clinic records.");
        await tx.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
    }, { isolationLevel: "Serializable" });
    console.log("Administrator ready. Sign in again to refresh the UI.");
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
}).finally(() => prisma.$disconnect());
