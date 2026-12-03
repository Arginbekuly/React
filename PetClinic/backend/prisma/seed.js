require("dotenv").config();
const prisma = require("../src/config/database");

const names = [
    "Luna", "Milo", "Bella", "Oliver", "Nala", "Leo", "Ruby", "Teddy", "Cleo", "Charlie",
    "Willow", "Poppy", "Oscar", "Pepper", "Jasper", "Rosie", "Olive", "Finn", "Coco", "Archie",
    "Mochi", "Loki", "Maisie", "Biscuit", "Maple", "Hazel", "Ivy", "Simba", "Pip", "Benny"
];
const breeds = [
    ["DOG", "Labrador Retriever", 25, 36], ["DOG", "Beagle", 9, 14],
    ["DOG", "Border Collie", 13, 22], ["DOG", "Miniature Schnauzer", 5, 9],
    ["DOG", "Cavalier King Charles Spaniel", 5, 8], ["DOG", "Golden Retriever", 24, 34],
    ["CAT", "Domestic Shorthair", 3, 6], ["CAT", "Maine Coon", 4, 8],
    ["CAT", "Ragdoll", 4, 7], ["CAT", "British Shorthair", 3, 7],
    ["CAT", "Siamese", 2.8, 5], ["CAT", "Russian Blue", 3, 5.5],
    ["RABBIT", "Holland Lop", 1.3, 1.9], ["RABBIT", "Mini Rex", 1.4, 2],
    ["BIRD", "Cockatiel", 0.08, 0.13], ["BIRD", "Budgerigar", 0.025, 0.05]
];
const veterinaryTeam = [
    ["amelia", "Dr. Amelia Reed", "Preventive care", "Focuses on wellness visits, vaccinations, and practical preventive care plans for dogs and cats."],
    ["samir", "Dr. Samir Patel", "Feline medicine", "Provides routine and follow-up care for cats, with an emphasis on low-stress examinations."],
    ["maya", "Dr. Maya Brooks", "Small mammals and birds", "Works with rabbits and companion birds, from nutrition consultations to annual health checks."]
];

async function main() {
    if (process.env.NODE_ENV === "production") throw new Error("Demo seeding is only available outside production.");
    const ownerEmail = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
    const owner = ownerEmail
        ? await prisma.user.findFirst({ where: { email: ownerEmail, role: "OWNER", disabledAt: null } })
        : await prisma.user.upsert({
            where: { email: "demo-owner@petclinic.example" }, update: {},
            create: { fullName: "PetClinic Demo Owner", email: "demo-owner@petclinic.example" }
        });
    if (!owner || owner.role !== "OWNER" || owner.disabledAt) throw new Error("Select an active owner account.");

    const today = new Date();
    const demoPets = Array.from({ length: 120 }, (_, index) => {
        const [species, breed, minimum, maximum] = breeds[index % breeds.length];
        const years = 1 + (index * 7 % (species === "RABBIT" ? 7 : 12));
        const birthDate = new Date(Date.UTC(today.getUTCFullYear() - years, index % 12, 1 + (index * 11 % 27)));
        const weightKg = Number((minimum + (maximum - minimum) * ((index * 13 % 23) / 22)).toFixed(3));
        return {
            ownerId: owner.id, seedKey: "clinic-demo-" + owner.id + "-" + index,
            name: names[index % names.length], species, breed,
            gender: (index + Math.floor(index / breeds.length)) % 2 ? "FEMALE" : "MALE",
            birthDate, weightKg
        };
    });
    const added = await prisma.pet.createMany({ data: demoPets, skipDuplicates: true });
    for (const [key, fullName, specialty, bio] of veterinaryTeam) {
        const email = "demo-" + key + "@petclinic.example";
        const user = await prisma.user.upsert({
            where: { email }, update: {}, create: { email, fullName, role: "VET" }
        });
        if (user.role === "VET" && !user.disabledAt) {
            await prisma.veterinarian.upsert({
                where: { userId: user.id }, update: {}, create: { userId: user.id, specialty, bio }
            });
        }
    }
    console.log("Demo pets added: " + added.count + ". Seed entries for owner: " +
        await prisma.pet.count({ where: { ownerId: owner.id, seedKey: { not: null } } }));
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
}).finally(() => prisma.$disconnect());
