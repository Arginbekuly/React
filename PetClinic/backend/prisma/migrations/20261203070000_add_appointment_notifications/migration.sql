BEGIN;

CREATE TABLE "appointment_notifications" (
    "id" SERIAL NOT NULL,
    "appointmentId" INTEGER NOT NULL,
    "status" "AppointmentStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),
    CONSTRAINT "appointment_notifications_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "appointment_notifications_appointmentId_fkey"
        FOREIGN KEY ("appointmentId") REFERENCES "appointments"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "appointment_notifications_appointmentId_status_key"
    ON "appointment_notifications"("appointmentId", "status");

COMMIT;
