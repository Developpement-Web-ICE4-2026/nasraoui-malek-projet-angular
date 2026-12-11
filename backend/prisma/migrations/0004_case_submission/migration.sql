CREATE TYPE "CaseInputKind" AS ENUM ('PHYSICAL', 'DIGITAL');

CREATE TABLE "DentalCase" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "clinicId" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "inputKind" "CaseInputKind" NOT NULL,
    "instructions" TEXT NOT NULL,
    "dueAt" TIMESTAMPTZ(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DentalCase_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "DentalCase_initial_status" CHECK ("status" = 'REQUESTED'),
    CONSTRAINT "DentalCase_deadline" CHECK ("dueAt" > "createdAt"),
    CONSTRAINT "DentalCase_clinicId_fkey" FOREIGN KEY ("clinicId") REFERENCES "Clinic"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DentalCase_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DentalCase_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("slug") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "DentalCase_code_key" ON "DentalCase"("code");
CREATE INDEX "DentalCase_clinicId_createdAt_idx" ON "DentalCase"("clinicId", "createdAt");
CREATE INDEX "DentalCase_creatorId_createdAt_idx" ON "DentalCase"("creatorId", "createdAt");
CREATE INDEX "DentalCase_status_dueAt_idx" ON "DentalCase"("status", "dueAt");
