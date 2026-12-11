ALTER TABLE "DentalCase" DROP CONSTRAINT "DentalCase_initial_status";
ALTER TABLE "DentalCase" ADD CONSTRAINT "DentalCase_status" CHECK ("status" IN
  ('REQUESTED','AWAITING_COLLECTION','RECEIVED','IN_PRODUCTION','QUALITY_CONTROL','READY_FOR_DELIVERY','OUT_FOR_DELIVERY','DELIVERED','REJECTED','CANCELED'));
CREATE TABLE "CaseStatusHistory" (
  "id" TEXT PRIMARY KEY, "caseId" TEXT NOT NULL, "actorId" TEXT NOT NULL,
  "fromStatus" TEXT, "toStatus" TEXT NOT NULL, "note" TEXT,
  "at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("caseId") REFERENCES "DentalCase"("id") ON DELETE CASCADE
);
CREATE INDEX "CaseStatusHistory_caseId_at_idx" ON "CaseStatusHistory"("caseId", "at");
-- Preserve the real creation actor/time for existing requests; no invented transition dates.
INSERT INTO "CaseStatusHistory" ("id","caseId","actorId","toStatus","at")
SELECT 'initial-' || "id", "id", "creatorId", 'REQUESTED', "createdAt" FROM "DentalCase";
