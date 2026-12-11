CREATE TABLE "MediaFile" (
  "id" TEXT PRIMARY KEY, "caseId" TEXT NOT NULL, "ownerId" TEXT NOT NULL,
  "name" TEXT NOT NULL, "mime" TEXT NOT NULL, "size" INTEGER NOT NULL CHECK ("size" BETWEEN 1 AND 10485760),
  "key" TEXT NOT NULL UNIQUE, "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finalizedAt" TIMESTAMPTZ(3),
  FOREIGN KEY ("caseId") REFERENCES "DentalCase"("id") ON DELETE CASCADE
);
CREATE INDEX "MediaFile_caseId_createdAt_idx" ON "MediaFile"("caseId", "createdAt");
