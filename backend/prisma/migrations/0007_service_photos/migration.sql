ALTER TABLE "Service" ADD COLUMN "coverPhoto" TEXT;
ALTER TABLE "Service" ADD COLUMN "galleryPhotos" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
-- Seed the existing demo zirconia card with clearly labeled illustrative equipment imagery.
UPDATE "Service" SET "coverPhoto" = 'milling-machine', "galleryPhotos" = ARRAY['resin-printer-1', 'intraoral-scanner']::TEXT[]
WHERE "slug" = 'zirconia' AND "coverPhoto" IS NULL AND cardinality("galleryPhotos") = 0;
