const { PrismaClient } = require("../generated/prisma");

const prisma = new PrismaClient();

async function checkDatabase() {
    try {
        const [connection] = await prisma.$queryRaw`
            SELECT current_database() AS database, current_schema() AS schema
        `;
        console.log(`Connected to PostgreSQL database ${connection.database}, schema ${connection.schema}`);
    } finally {
        await prisma.$disconnect();
    }
}

checkDatabase().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
