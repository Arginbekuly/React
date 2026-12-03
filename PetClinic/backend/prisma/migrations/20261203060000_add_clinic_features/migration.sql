BEGIN;
-- CreateEnum
CREATE TYPE "Species" AS ENUM ('DOG', 'CAT', 'RABBIT', 'BIRD', 'OTHER');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ReminderState" AS ENUM ('UPCOMING', 'OVERDUE');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "disabledAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "pets" (
    "id" SERIAL NOT NULL,
    "ownerId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "species" "Species" NOT NULL,
    "breed" TEXT NOT NULL,
    "gender" "Gender" NOT NULL,
    "birthDate" DATE NOT NULL,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "notes" TEXT,
    "seedKey" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "veterinarians" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "specialty" TEXT NOT NULL,
    "bio" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "veterinarians_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "appointments" (
    "id" SERIAL NOT NULL,
    "petId" INTEGER NOT NULL,
    "veterinarianId" INTEGER NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "AppointmentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_records" (
    "id" SERIAL NOT NULL,
    "petId" INTEGER NOT NULL,
    "veterinarianId" INTEGER NOT NULL,
    "visitDate" DATE NOT NULL,
    "diagnosis" TEXT NOT NULL,
    "treatment" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "medical_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vaccinations" (
    "id" SERIAL NOT NULL,
    "petId" INTEGER NOT NULL,
    "veterinarianId" INTEGER NOT NULL,
    "vaccine" TEXT NOT NULL,
    "vaccineKey" TEXT NOT NULL,
    "administeredOn" DATE NOT NULL,
    "nextDueOn" DATE,

    CONSTRAINT "vaccinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reminder_reads" (
    "userId" INTEGER NOT NULL,
    "vaccinationId" INTEGER NOT NULL,
    "dueOn" DATE NOT NULL,
    "state" "ReminderState" NOT NULL,

    CONSTRAINT "reminder_reads_pkey" PRIMARY KEY ("userId","vaccinationId","dueOn","state")
);

-- CreateIndex
CREATE UNIQUE INDEX "pets_seedKey_key" ON "pets"("seedKey");

-- CreateIndex
CREATE INDEX "pets_ownerId_archivedAt_id_idx" ON "pets"("ownerId", "archivedAt", "id");

-- CreateIndex
CREATE INDEX "pets_species_birthDate_idx" ON "pets"("species", "birthDate");

-- CreateIndex
CREATE UNIQUE INDEX "veterinarians_userId_key" ON "veterinarians"("userId");

-- CreateIndex
CREATE INDEX "appointments_petId_startsAt_idx" ON "appointments"("petId", "startsAt");

-- CreateIndex
CREATE INDEX "appointments_veterinarianId_startsAt_idx" ON "appointments"("veterinarianId", "startsAt");

-- CreateIndex
CREATE INDEX "medical_records_petId_visitDate_idx" ON "medical_records"("petId", "visitDate");

-- CreateIndex
CREATE INDEX "vaccinations_petId_vaccineKey_administeredOn_idx" ON "vaccinations"("petId", "vaccineKey", "administeredOn");

-- AddForeignKey
ALTER TABLE "pets" ADD CONSTRAINT "pets_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "veterinarians" ADD CONSTRAINT "veterinarians_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_petId_fkey" FOREIGN KEY ("petId") REFERENCES "pets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_veterinarianId_fkey" FOREIGN KEY ("veterinarianId") REFERENCES "veterinarians"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_petId_fkey" FOREIGN KEY ("petId") REFERENCES "pets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_veterinarianId_fkey" FOREIGN KEY ("veterinarianId") REFERENCES "veterinarians"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vaccinations" ADD CONSTRAINT "vaccinations_petId_fkey" FOREIGN KEY ("petId") REFERENCES "pets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vaccinations" ADD CONSTRAINT "vaccinations_veterinarianId_fkey" FOREIGN KEY ("veterinarianId") REFERENCES "veterinarians"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminder_reads" ADD CONSTRAINT "reminder_reads_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminder_reads" ADD CONSTRAINT "reminder_reads_vaccinationId_fkey" FOREIGN KEY ("vaccinationId") REFERENCES "vaccinations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Enforce one active booking per veterinarian and pet in each 30-minute slot.
CREATE UNIQUE INDEX "appointments_active_vet_slot_key" ON "appointments" ("veterinarianId", "startsAt") WHERE "status" IN ('PENDING', 'CONFIRMED');
CREATE UNIQUE INDEX "appointments_active_pet_slot_key" ON "appointments" ("petId", "startsAt") WHERE "status" IN ('PENDING', 'CONFIRMED');
COMMIT;
